namespace ChatApi.Policy;

// Value Objects
public record CoverageItem(string Name, string Description, string SourceSection, string? SourcePage);
public record Exclusion(string Name, string Description, string SourceSection);
public record Deductible(decimal Amount, string Currency, string Applicability);
public record CoverageLimit(decimal Amount, string Currency, string Scope);
public record ClaimProcedure(List<string> Steps, string SourceSection);
public record ConfidenceScore(double Value, double Threshold = 0.8);
public record AmbiguousClause(string ClauseText, string SourceSection, string Reason);

// Domain Events
public record StructuredDataExtracted(
    Guid PolicyDocumentId,
    string UserId,
    List<CoverageItem> Coverages,
    List<Exclusion> Exclusions,
    List<Deductible> Deductibles,
    List<CoverageLimit> Limits,
    List<ClaimProcedure> Procedures);

public record ExtractionConfidenceScored(Guid PolicyDocumentId, ConfidenceScore Score);
public record PolicySummaryGenerated(Guid PolicyDocumentId, string Summary);
public record AmbiguousClauseDetected(Guid PolicyDocumentId, AmbiguousClause Clause);
public record UnrecognizedFormatDetected(Guid PolicyDocumentId, string Reason);

// Aggregate
public class PolicyKnowledge
{
    public Guid Id { get; set; }
    public Guid PolicyDocumentId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public List<CoverageItem> Coverages { get; set; } = [];
    public List<Exclusion> Exclusions { get; set; } = [];
    public List<Deductible> Deductibles { get; set; } = [];
    public List<CoverageLimit> Limits { get; set; } = [];
    public List<ClaimProcedure> Procedures { get; set; } = [];
    public ConfidenceScore? Confidence { get; set; }
    public string? Summary { get; set; }
    public List<AmbiguousClause> AmbiguousClauses { get; set; } = [];

    public void Apply(StructuredDataExtracted evt)
    {
        PolicyDocumentId = evt.PolicyDocumentId;
        UserId = evt.UserId;
        Coverages = evt.Coverages;
        Exclusions = evt.Exclusions;
        Deductibles = evt.Deductibles;
        Limits = evt.Limits;
        Procedures = evt.Procedures;
    }

    public void Apply(ExtractionConfidenceScored evt)
    {
        Confidence = evt.Score;
    }

    public void Apply(PolicySummaryGenerated evt)
    {
        Summary = evt.Summary;
    }

    public void Apply(AmbiguousClauseDetected evt)
    {
        AmbiguousClauses.Add(evt.Clause);
    }
}
