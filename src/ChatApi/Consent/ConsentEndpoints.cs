using Marten;
using Wolverine.Http;
using Wolverine.Http.Marten;
using Wolverine.Marten;

namespace ChatApi.Consent;

// Commands
public record GrantConsentCommand(string UserId);

// Responses
public record ConsentStatusResponse(
    Guid ConsentId,
    string UserId,
    ConsentState State,
    RetentionPolicy? Retention,
    DateTimeOffset? GrantedAt,
    DateTimeOffset? RevokedAt);

public static class ConsentEndpoints
{
    [WolverinePost("/consent/grant")]
    public static (CreationResponse, IStartStream) GrantConsent(GrantConsentCommand command)
    {
        var consentId = Guid.NewGuid();
        var evt = new UserConsentGranted(
            command.UserId,
            DateTimeOffset.UtcNow,
            new RetentionPolicy(TimeSpan.FromDays(1), true));

        return (
            new CreationResponse($"/consent/{consentId}"),
            MartenOps.StartStream<ConsentRecord>(consentId, evt));
    }

    [WolverinePost("/consent/{id}/revoke")]
    public static (ConsentStatusResponse, Events) RevokeConsent(
        [Aggregate] ConsentRecord consent)
    {
        var evt = new UserConsentRevoked(consent.UserId, DateTimeOffset.UtcNow);
        return (
            new ConsentStatusResponse(
                consent.Id, consent.UserId, ConsentState.Revoked,
                consent.Retention, consent.GrantedAt, DateTimeOffset.UtcNow),
            [evt]);
    }

    [WolverineGet("/consent/status/{id}")]
    public static ConsentStatusResponse GetStatus([Aggregate] ConsentRecord consent)
    {
        return new ConsentStatusResponse(
            consent.Id, consent.UserId, consent.State,
            consent.Retention, consent.GrantedAt, consent.RevokedAt);
    }

    [WolverineGet("/consent/user/{userId}")]
    public static async Task<IResult> GetByUser(string userId, IQuerySession session)
    {
        var consent = await session.Query<ConsentRecord>()
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.GrantedAt)
            .FirstOrDefaultAsync();

        if (consent is null) return Results.NotFound();
        return Results.Ok(new ConsentStatusResponse(
            consent.Id, consent.UserId, consent.State,
            consent.Retention, consent.GrantedAt, consent.RevokedAt));
    }
}
