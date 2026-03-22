using System.ComponentModel;
using System.Text.Json;
using Marten;
using Microsoft.Extensions.AI;

namespace ChatApi.RiskEvents;

/// <summary>
/// AI tools for risk event operations, registered with Copilot sessions via AIFunctionFactory.
/// </summary>
public static class RiskEventTools
{
    /// <summary>
    /// Creates the report_risk_event tool — captures incident details and starts a Marten event stream.
    /// Includes incident type classification (6.2, 6.3).
    /// </summary>
    public static AIFunction CreateReportRiskEventTool(IServiceProvider services, string userId)
    {
        return AIFunctionFactory.Create(
            async (
                [Description("Description of the incident or risk event")] string description,
                [Description("Type of incident: vehicle_collision, property_damage, theft, medical, liability, or unknown")] string incidentType,
                [Description("When the incident occurred (optional)")] string? time,
                [Description("Where the incident occurred (optional)")] string? location) =>
            {
                using var scope = services.CreateScope();
                var session = scope.ServiceProvider.GetRequiredService<IDocumentSession>();

                var type = ClassifyIncidentType(incidentType);
                var riskEventId = Guid.NewGuid();

                var reported = new RiskEventReported(riskEventId, userId, type, description);
                session.Events.StartStream<RiskEvent>(riskEventId, reported);

                // If details are provided, also append them
                if (time is not null || location is not null)
                {
                    var details = new IncidentDetails(time, location, description);
                    session.Events.Append(riskEventId, new RiskEventDescribed(riskEventId, details));
                }

                await session.SaveChangesAsync();

                var result = new
                {
                    RiskEventId = riskEventId,
                    IncidentType = type.ToString(),
                    Description = description,
                    Time = time,
                    Location = location,
                    Status = "reported",
                    NeedsMoreDetails = time is null || location is null
                };

                return JsonSerializer.Serialize(result);
            },
            "report_risk_event",
            "Report a risk event (incident) that the policyholder has experienced. Captures incident type, time, location, and circumstances. Call this when the user describes an accident, loss, or incident.");
    }

    /// <summary>
    /// Classify incident type from string with ambiguity handling (task 6.3).
    /// </summary>
    private static IncidentType ClassifyIncidentType(string input)
    {
        var normalized = input.ToLowerInvariant().Trim();
        return normalized switch
        {
            "vehicle_collision" or "car accident" or "auto accident" or "collision" => IncidentType.VehicleCollision,
            "property_damage" or "property" or "damage" => IncidentType.PropertyDamage,
            "theft" or "stolen" or "burglary" or "robbery" => IncidentType.Theft,
            "medical" or "injury" or "health" or "hospital" => IncidentType.Medical,
            "liability" or "lawsuit" or "third party" => IncidentType.Liability,
            _ => IncidentType.Unknown
        };
    }
}
