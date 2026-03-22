using Marten;
using Wolverine;

namespace ChatApi.Consent;

// Audit document stored in Marten
public class ConsentAuditDocument
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string EventType { get; set; } = string.Empty;
    public string Details { get; set; } = string.Empty;
    public DateTimeOffset Timestamp { get; set; }
    public bool Anonymized { get; set; }
}

// Audit log handlers for consent events
public static class ConsentAuditHandler
{
    public static void Handle(UserConsentGranted evt, IDocumentSession session)
    {
        session.Store(new ConsentAuditDocument
        {
            Id = Guid.NewGuid(),
            UserId = evt.UserId,
            EventType = "consent.granted",
            Details = $"Consent granted with retention: {evt.Retention.Duration}",
            Timestamp = evt.GrantedAt
        });
    }

    public static void Handle(UserConsentRevoked evt, IDocumentSession session)
    {
        session.Store(new ConsentAuditDocument
        {
            Id = Guid.NewGuid(),
            UserId = evt.UserId,
            EventType = "consent.revoked",
            Details = "Consent revoked, data deletion cascade initiated",
            Timestamp = evt.RevokedAt
        });
    }
}

// Data retention scheduling
public record CheckDataRetention(string UserId);

public static class DataRetentionHandler
{
    public static async Task Handle(CheckDataRetention command, IDocumentSession session, IMessageBus bus)
    {
        var consent = await session.Query<ConsentRecord>()
            .Where(x => x.UserId == command.UserId && x.State == ConsentState.Granted)
            .FirstOrDefaultAsync();

        if (consent?.Retention?.AutoDeleteEnabled == true && consent.GrantedAt.HasValue)
        {
            var elapsed = DateTimeOffset.UtcNow - consent.GrantedAt.Value;
            if (elapsed >= consent.Retention.Duration)
            {
                // Retention expired — trigger revocation
                var stream = await session.Events.FetchForWriting<ConsentRecord>(consent.Id);
                stream.AppendOne(new UserConsentRevoked(command.UserId, DateTimeOffset.UtcNow));
            }
            else
            {
                // Schedule next check
                await bus.ScheduleAsync(command, consent.Retention.Duration - elapsed);
            }
        }
    }

    // Schedule retention check when consent is granted
    public static async Task Handle(UserConsentGranted evt, IMessageBus bus)
    {
        if (evt.Retention.AutoDeleteEnabled)
        {
            await bus.ScheduleAsync(new CheckDataRetention(evt.UserId), evt.Retention.Duration);
        }
    }
}
