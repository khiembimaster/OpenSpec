using Marten;

namespace ChatApi.Conversations;

/// <summary>
/// Task 8.4: Audit logging via Wolverine handler for BotResponseGenerated.
/// Task 8.5: UserConfusionDetected — confusion detection delegated to Copilot via system prompt.
/// </summary>
public class ConversationAuditDocument
{
    public Guid Id { get; set; }
    public Guid ConversationId { get; set; }
    public string? CopilotSessionId { get; set; }
    public List<string>? ToolInvocations { get; set; }
    public List<Guid>? PolicyKnowledgeIds { get; set; }
    public DateTimeOffset Timestamp { get; set; }
}

public static class ConversationAuditHandler
{
    /// <summary>
    /// Task 8.4: Captures tool invocations, Copilot session ID, policy knowledge IDs referenced.
    /// </summary>
    public static void Handle(BotResponseGenerated evt, IDocumentSession session)
    {
        session.Store(new ConversationAuditDocument
        {
            Id = Guid.NewGuid(),
            ConversationId = evt.ConversationId,
            CopilotSessionId = evt.Metadata.CopilotSessionId,
            ToolInvocations = evt.Metadata.ToolInvocations,
            PolicyKnowledgeIds = evt.Metadata.PolicyKnowledgeIds,
            Timestamp = evt.Timestamp
        });
    }
}
