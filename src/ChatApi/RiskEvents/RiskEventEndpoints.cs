using Marten;
using Wolverine.Http;
using Wolverine.Http.Marten;

namespace ChatApi.RiskEvents;

// Responses
public record RiskEventResponse(
    Guid Id,
    string UserId,
    IncidentType Type,
    string Description,
    IncidentDetails? Details,
    CoverageResult? Coverage);

/// <summary>
/// Wolverine HTTP endpoints for RiskEvent persistence across sessions (task 6.4).
/// </summary>
public static class RiskEventEndpoints
{
    [WolverineGet("/risk-events/{userId}")]
    public static async Task<IReadOnlyList<RiskEventResponse>> ListUserRiskEvents(
        string userId, IQuerySession session)
    {
        var events = await session.Query<RiskEvent>()
            .Where(x => x.UserId == userId)
            .ToListAsync();

        return events.Select(e => new RiskEventResponse(
            e.Id, e.UserId, e.Type, e.Description, e.Details, e.Coverage))
            .ToList();
    }

    [WolverineGet("/risk-events/detail/{id}")]
    public static RiskEventResponse GetRiskEvent([Aggregate] RiskEvent riskEvent)
    {
        return new RiskEventResponse(
            riskEvent.Id, riskEvent.UserId, riskEvent.Type,
            riskEvent.Description, riskEvent.Details, riskEvent.Coverage);
    }
}
