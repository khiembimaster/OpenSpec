namespace ChatApi.Consent;

// Value Objects
public record RetentionPolicy(TimeSpan Duration, bool AutoDeleteEnabled);

public enum ConsentState { None, Granted, Revoked }

// Domain Events
public record UserConsentGranted(string UserId, DateTimeOffset GrantedAt, RetentionPolicy Retention);
public record UserConsentRevoked(string UserId, DateTimeOffset RevokedAt);

// Aggregate
public class ConsentRecord
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public ConsentState State { get; set; } = ConsentState.None;
    public RetentionPolicy? Retention { get; set; }
    public DateTimeOffset? GrantedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }

    public void Apply(UserConsentGranted evt)
    {
        UserId = evt.UserId;
        State = ConsentState.Granted;
        Retention = evt.Retention;
        GrantedAt = evt.GrantedAt;
        RevokedAt = null;
    }

    public void Apply(UserConsentRevoked evt)
    {
        State = ConsentState.Revoked;
        RevokedAt = evt.RevokedAt;
    }
}
