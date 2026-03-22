namespace ChatApi.Conversations;

// Value Objects
public record Message(string Sender, string Content, DateTimeOffset Timestamp, Dictionary<string, string>? Metadata = null);
public record ResponseMetadata(string? CopilotSessionId, List<string>? ToolInvocations, List<Guid>? PolicyKnowledgeIds);

// Domain Events
public record ConversationStarted(Guid ConversationId, string UserId, DateTimeOffset StartedAt);
public record UserMessageReceived(Guid ConversationId, string Content, DateTimeOffset Timestamp);
public record BotResponseGenerated(
    Guid ConversationId,
    string Content,
    ResponseMetadata Metadata,
    DateTimeOffset Timestamp);
public record UserConfusionDetected(Guid ConversationId, string RepeatedTopic, DateTimeOffset DetectedAt);
public record GuidanceCompleted(Guid ConversationId, Guid RiskEventId, DateTimeOffset CompletedAt);

// Aggregate
public class Conversation
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTimeOffset StartedAt { get; set; }
    public List<Message> Messages { get; set; } = [];
    public ResponseMetadata? LastResponseMetadata { get; set; }

    public void Apply(ConversationStarted evt)
    {
        UserId = evt.UserId;
        StartedAt = evt.StartedAt;
    }

    public void Apply(UserMessageReceived evt)
    {
        Messages.Add(new Message("user", evt.Content, evt.Timestamp));
    }

    public void Apply(BotResponseGenerated evt)
    {
        Messages.Add(new Message("bot", evt.Content, evt.Timestamp));
        LastResponseMetadata = evt.Metadata;
    }

    public void Apply(UserConfusionDetected _) { }

    public void Apply(GuidanceCompleted _) { }
}
