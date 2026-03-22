using Wolverine.Http;
using Wolverine.Marten;

namespace ChatApi.Sessions;

// Value Objects
public enum ConnectionState { Online, Offline, Syncing }

// Domain Events
public record AppSessionStarted(Guid SessionId, string UserId, string AuthToken, DateTimeOffset StartedAt);

// Aggregate
public class ChatSession
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public ConnectionState Connection { get; set; } = ConnectionState.Online;
    public DateTimeOffset StartedAt { get; set; }

    public void Apply(AppSessionStarted evt)
    {
        UserId = evt.UserId;
        Connection = ConnectionState.Online;
        StartedAt = evt.StartedAt;
    }
}

// Request DTOs
public record StartSessionCommand(string UserId, string AuthToken);
public record SessionResponse(Guid SessionId, string UserId, ConnectionState Connection, DateTimeOffset StartedAt);

/// <summary>
/// Task 9.1-9.2: ChatSession lifecycle with auth token validation.
/// </summary>
public static class ChatSessionEndpoints
{
    [WolverinePost("/sessions/start")]
    public static IResult StartSession(StartSessionCommand command)
    {
        if (string.IsNullOrWhiteSpace(command.AuthToken))
            return Results.Problem(detail: "Auth token is required.", statusCode: 401);

        var sessionId = Guid.NewGuid();
        var evt = new AppSessionStarted(sessionId, command.UserId, command.AuthToken, DateTimeOffset.UtcNow);

        return Results.Created($"/sessions/{sessionId}",
            new SessionResponse(sessionId, command.UserId, ConnectionState.Online, evt.StartedAt));
    }
}
