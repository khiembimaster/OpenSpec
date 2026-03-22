namespace ChatApi.RiskEvents;

// Value Objects
public enum IncidentType
{
    VehicleCollision,
    PropertyDamage,
    Theft,
    Medical,
    Liability,
    Unknown
}

public record IncidentDetails(
    string? Time,
    string? Location,
    string Circumstances);

public record CoverageResult(
    string Status, // covered, not_covered, ambiguous
    List<string> ReferencedSections,
    List<string> Exclusions);

// Domain Events
public record RiskEventReported(
    Guid RiskEventId,
    string UserId,
    IncidentType Type,
    string Description);

public record RiskEventDescribed(
    Guid RiskEventId,
    IncidentDetails Details);

public record CoverageAnalysisCompleted(
    Guid RiskEventId,
    CoverageResult Result);

public record ExclusionFlagged(
    Guid RiskEventId,
    string ExclusionName,
    string ExclusionDescription,
    string SourceSection);

// Aggregate
public class RiskEvent
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public IncidentType Type { get; set; } = IncidentType.Unknown;
    public string Description { get; set; } = string.Empty;
    public IncidentDetails? Details { get; set; }
    public CoverageResult? Coverage { get; set; }
    public List<string> FlaggedExclusions { get; set; } = [];
    public List<Guid> AssociatedPolicyIds { get; set; } = [];

    public void Apply(RiskEventReported evt)
    {
        UserId = evt.UserId;
        Type = evt.Type;
        Description = evt.Description;
    }

    public void Apply(RiskEventDescribed evt)
    {
        Details = evt.Details;
    }

    public void Apply(CoverageAnalysisCompleted evt)
    {
        Coverage = evt.Result;
    }

    public void Apply(ExclusionFlagged evt)
    {
        FlaggedExclusions.Add($"{evt.ExclusionName}: {evt.ExclusionDescription}");
    }
}
