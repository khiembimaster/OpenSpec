using System.ComponentModel;
using System.Text.Json;
using ChatApi.Policy;
using ChatApi.RiskEvents;
using Marten;
using Microsoft.Extensions.AI;

namespace ChatApi.Guidance;

// Value Objects
public record GuidanceStep(int Order, string Instruction, string? PolicyReference);
public record Disclaimer(string Text, string Type);

// Domain Events
public record GuidanceStepGenerated(
    Guid RiskEventId,
    List<GuidanceStep> Steps,
    Disclaimer Disclaimer);

public record DisclaimerAttached(Guid RiskEventId, Disclaimer Disclaimer);

// Aggregate
public class GuidanceResponse
{
    public Guid Id { get; set; }
    public Guid RiskEventId { get; set; }
    public List<GuidanceStep> Steps { get; set; } = [];
    public Disclaimer? Disclaimer { get; set; }

    public void Apply(GuidanceStepGenerated evt)
    {
        RiskEventId = evt.RiskEventId;
        Steps = evt.Steps;
        Disclaimer = evt.Disclaimer;
    }

    public void Apply(DisclaimerAttached evt)
    {
        Disclaimer = evt.Disclaimer;
    }
}

/// <summary>
/// AI tools for coverage analysis and guidance generation (tasks 7.1-7.3).
/// </summary>
public static class GuidanceTools
{
    private static readonly Disclaimer StandardDisclaimer = new(
        "This is informational guidance only and does not constitute professional insurance or legal advice. " +
        "Please consult your insurance provider or a licensed professional for definitive answers.",
        "standard");

    /// <summary>
    /// Task 7.1: analyze_coverage tool — match RiskEvent against PolicyKnowledge.
    /// Task 7.3: includes confidence passthrough.
    /// </summary>
    public static AIFunction CreateAnalyzeCoverageTool(IServiceProvider services, string userId)
    {
        return AIFunctionFactory.Create(
            async (
                [Description("The risk event ID to analyze coverage for")] string riskEventId,
                [Description("The incident type")] string incidentType,
                [Description("Description of the incident")] string description) =>
            {
                using var scope = services.CreateScope();
                var session = scope.ServiceProvider.GetRequiredService<IQuerySession>();

                var knowledge = await session.Query<PolicyKnowledge>()
                    .Where(x => x.UserId == userId)
                    .ToListAsync();

                if (knowledge.Count == 0)
                    return JsonSerializer.Serialize(new
                    {
                        Status = "no_policy",
                        Message = "No policy data found. Please upload your insurance policy first."
                    });

                var referencedSections = new List<string>();
                var exclusions = new List<string>();
                var status = "ambiguous";
                double? minConfidence = null;

                foreach (var pk in knowledge)
                {
                    // Track minimum confidence for passthrough (7.3)
                    if (pk.Confidence is not null)
                        minConfidence = minConfidence.HasValue
                            ? Math.Min(minConfidence.Value, pk.Confidence.Value)
                            : pk.Confidence.Value;

                    // Check coverage matches
                    var matchedCoverages = pk.Coverages
                        .Where(c => c.Description.Contains(incidentType, StringComparison.OrdinalIgnoreCase)
                                 || c.Description.Contains(description, StringComparison.OrdinalIgnoreCase))
                        .ToList();

                    if (matchedCoverages.Count > 0)
                    {
                        status = "covered";
                        referencedSections.AddRange(matchedCoverages.Select(c => c.SourceSection));
                    }

                    // Check exclusion matches
                    var matchedExclusions = pk.Exclusions
                        .Where(e => e.Description.Contains(incidentType, StringComparison.OrdinalIgnoreCase)
                                 || e.Description.Contains(description, StringComparison.OrdinalIgnoreCase))
                        .ToList();

                    if (matchedExclusions.Count > 0)
                    {
                        status = matchedCoverages.Count > 0 ? "ambiguous" : "not_covered";
                        exclusions.AddRange(matchedExclusions.Select(e => $"{e.Name}: {e.Description} (Section: {e.SourceSection})"));
                    }
                }

                var result = new
                {
                    RiskEventId = riskEventId,
                    Status = status,
                    ReferencedSections = referencedSections,
                    Exclusions = exclusions,
                    ConfidenceScore = minConfidence,
                    LowConfidence = minConfidence.HasValue && minConfidence.Value <= 0.8,
                    ConfidenceWarning = minConfidence.HasValue && minConfidence.Value <= 0.8
                        ? "Policy data has lower confidence. Please verify with your insurer."
                        : (string?)null
                };

                return JsonSerializer.Serialize(result);
            },
            "analyze_coverage",
            "Analyze whether a reported risk event is covered by the user's insurance policies. Returns covered/not_covered/ambiguous with policy section references and exclusions.");
    }

    /// <summary>
    /// Task 7.2: generate_guidance tool — produce ordered steps with policy references and disclaimers.
    /// Task 7.3: includes confidence passthrough.
    /// </summary>
    public static AIFunction CreateGenerateGuidanceTool(IServiceProvider services, string userId)
    {
        return AIFunctionFactory.Create(
            async (
                [Description("The risk event ID")] string riskEventId,
                [Description("Coverage status: covered, not_covered, or ambiguous")] string coverageStatus,
                [Description("The incident type")] string incidentType,
                [Description("Referenced policy sections (comma-separated)")] string? referencedSections) =>
            {
                using var scope = services.CreateScope();
                var session = scope.ServiceProvider.GetRequiredService<IQuerySession>();

                var knowledge = await session.Query<PolicyKnowledge>()
                    .Where(x => x.UserId == userId)
                    .ToListAsync();

                // Build guidance steps based on coverage status and claim procedures
                var steps = new List<object>();
                var stepOrder = 1;

                if (coverageStatus == "covered" || coverageStatus == "ambiguous")
                {
                    steps.Add(new { Order = stepOrder++, Instruction = "Document the incident with photos, notes, and any witness information.", PolicyReference = (string?)null });
                    steps.Add(new { Order = stepOrder++, Instruction = "Contact your insurance provider to report the claim as soon as possible.", PolicyReference = (string?)null });

                    // Add claim procedure steps from policy
                    foreach (var pk in knowledge)
                    {
                        foreach (var procedure in pk.Procedures)
                        {
                            foreach (var step in procedure.Steps)
                            {
                                steps.Add(new { Order = stepOrder++, Instruction = step, PolicyReference = procedure.SourceSection });
                            }
                        }
                    }

                    steps.Add(new { Order = stepOrder++, Instruction = "Keep records of all communications with your insurer.", PolicyReference = (string?)null });
                }
                else
                {
                    steps.Add(new { Order = stepOrder++, Instruction = "Based on the analysis, this incident may not be covered under your current policy.", PolicyReference = (string?)null });
                    steps.Add(new { Order = stepOrder++, Instruction = "Contact your insurance provider directly to confirm coverage status.", PolicyReference = (string?)null });
                    steps.Add(new { Order = stepOrder++, Instruction = "Consider consulting a licensed insurance professional for a second opinion.", PolicyReference = (string?)null });
                    steps.Add(new { Order = stepOrder++, Instruction = "Check if you have other insurance policies that may provide coverage.", PolicyReference = (string?)null });
                }

                // Check for confidence passthrough (7.3)
                double? minConfidence = knowledge
                    .Where(pk => pk.Confidence is not null)
                    .Select(pk => pk.Confidence!.Value)
                    .DefaultIfEmpty(0)
                    .Min();

                var result = new
                {
                    RiskEventId = riskEventId,
                    CoverageStatus = coverageStatus,
                    Steps = steps,
                    Disclaimer = StandardDisclaimer.Text,
                    LowConfidence = minConfidence <= 0.8,
                    ConfidenceWarning = minConfidence <= 0.8
                        ? "The underlying policy data may be incomplete or inaccurate. Please verify with your insurer."
                        : (string?)null
                };

                return JsonSerializer.Serialize(result);
            },
            "generate_guidance",
            "Generate step-by-step actionable guidance for the policyholder based on coverage analysis results. Always call this after analyze_coverage to provide the user with next steps.");
    }
}
