using System.ComponentModel;
using System.Text.Json;
using Marten;
using Microsoft.Extensions.AI;

namespace ChatApi.Policy;

/// <summary>
/// AI tools for policy-related operations, registered with Copilot sessions via AIFunctionFactory.
/// </summary>
public static class PolicyTools
{
    /// <summary>
    /// Creates the lookup_policy tool for semantic search over user's policies.
    /// </summary>
    public static AIFunction CreateLookupPolicyTool(IServiceProvider services, string userId)
    {
        return AIFunctionFactory.Create(
            async ([Description("The search query about policy coverage")] string query) =>
            {
                using var scope = services.CreateScope();
                var session = scope.ServiceProvider.GetRequiredService<IQuerySession>();

                var knowledge = await session.Query<PolicyKnowledge>()
                    .Where(x => x.UserId == userId)
                    .ToListAsync();

                // Search across all user policies for relevant content
                var results = new List<object>();

                foreach (var pk in knowledge)
                {
                    // Match coverages
                    results.AddRange(pk.Coverages
                        .Where(c => c.Description.Contains(query, StringComparison.OrdinalIgnoreCase)
                                 || c.Name.Contains(query, StringComparison.OrdinalIgnoreCase))
                        .Select(c => new
                        {
                            Content = $"{c.Name}: {c.Description}",
                            c.SourceSection,
                            c.SourcePage,
                            Confidence = pk.Confidence?.Value ?? 0,
                            PolicyId = pk.PolicyDocumentId,
                            Type = "coverage"
                        }));

                    // Match exclusions
                    results.AddRange(pk.Exclusions
                        .Where(e => e.Description.Contains(query, StringComparison.OrdinalIgnoreCase)
                                 || e.Name.Contains(query, StringComparison.OrdinalIgnoreCase))
                        .Select(e => new
                        {
                            Content = $"{e.Name}: {e.Description}",
                            e.SourceSection,
                            SourcePage = (string?)null,
                            Confidence = pk.Confidence?.Value ?? 0,
                            PolicyId = pk.PolicyDocumentId,
                            Type = "exclusion"
                        }));

                    // Match deductibles
                    results.AddRange(pk.Deductibles
                        .Where(d => d.Applicability.Contains(query, StringComparison.OrdinalIgnoreCase))
                        .Select(d => new
                        {
                            Content = $"Deductible: {d.Amount} {d.Currency} ({d.Applicability})",
                            SourceSection = d.Applicability,
                            SourcePage = (string?)null,
                            Confidence = pk.Confidence?.Value ?? 0,
                            PolicyId = pk.PolicyDocumentId,
                            Type = "deductible"
                        }));

                    // Match limits
                    results.AddRange(pk.Limits
                        .Where(l => l.Scope.Contains(query, StringComparison.OrdinalIgnoreCase))
                        .Select(l => new
                        {
                            Content = $"Coverage Limit: {l.Amount} {l.Currency} ({l.Scope})",
                            SourceSection = l.Scope,
                            SourcePage = (string?)null,
                            Confidence = pk.Confidence?.Value ?? 0,
                            PolicyId = pk.PolicyDocumentId,
                            Type = "limit"
                        }));
                }

                if (results.Count == 0)
                    return "No matching policy information found. The user may need to upload their policy document.";

                return JsonSerializer.Serialize(results);
            },
            "lookup_policy",
            "Search the user's insurance policies for relevant coverage, exclusion, deductible, and limit information. Always call this before answering policy questions.");
    }

    /// <summary>
    /// Creates the extract_policy_data tool for document extraction.
    /// </summary>
    public static AIFunction CreateExtractPolicyDataTool(IServiceProvider services)
    {
        return AIFunctionFactory.Create(
            ([Description("The text content extracted from the policy document")] string documentContent,
             [Description("The policy document ID")] string documentId,
             [Description("The user ID")] string userId) =>
            {
                // This tool is used within extraction sessions to parse document content
                // The actual structured extraction is performed by the LLM via the system prompt
                return $"Extraction request received for document {documentId}. Processing content of length {documentContent.Length}.";
            },
            "extract_policy_data",
            "Extract structured insurance policy data from document text including coverages, exclusions, deductibles, limits, and claim procedures.");
    }
}
