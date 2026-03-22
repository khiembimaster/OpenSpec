using GitHub.Copilot.SDK;

namespace ChatApi.Copilot;

public record AuditEntry(
    string ConversationId,
    string SessionId,
    string EventType,
    string? ToolName,
    string? ToolCallId,
    bool? Success,
    DateTimeOffset Timestamp);

public class AuditEventHandler(ILogger<AuditEventHandler> logger)
{
    public void Subscribe(CopilotSession session, string conversationId, string sessionId)
    {
        session.On(ev =>
        {
            if (ev is ToolExecutionStartEvent toolStart)
            {
                var entry = new AuditEntry(
                    conversationId,
                    sessionId,
                    "tool.execution_start",
                    toolStart.Data?.ToolName,
                    toolStart.Data?.ToolCallId,
                    null,
                    DateTimeOffset.UtcNow);

                logger.LogInformation(
                    "Audit: Tool execution started — Conversation={ConversationId}, Session={SessionId}, Tool={ToolName}, CallId={ToolCallId}",
                    entry.ConversationId, entry.SessionId, entry.ToolName, entry.ToolCallId);
            }

            if (ev is ToolExecutionCompleteEvent toolComplete)
            {
                var entry = new AuditEntry(
                    conversationId,
                    sessionId,
                    "tool.execution_complete",
                    null,
                    toolComplete.Data?.ToolCallId,
                    toolComplete.Data?.Success,
                    DateTimeOffset.UtcNow);

                logger.LogInformation(
                    "Audit: Tool execution completed — Conversation={ConversationId}, Session={SessionId}, CallId={ToolCallId}, Success={Success}",
                    entry.ConversationId, entry.SessionId, entry.ToolCallId, entry.Success);
            }
        });
    }
}
