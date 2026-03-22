using ChatApi.Copilot;
using ChatApi.Guidance;
using ChatApi.Policy;
using ChatApi.RiskEvents;
using GitHub.Copilot.SDK;
using Marten;
using Microsoft.Extensions.AI;
using Wolverine.Http;
using Wolverine.Http.Marten;
using Wolverine.Marten;

namespace ChatApi.Conversations;

// Request/Response DTOs
public record StartConversationCommand(string UserId);
public record SendMessageCommand(string Content);
public record ConversationResponse(Guid Id, string UserId, DateTimeOffset StartedAt, int MessageCount);
public record MessageResponse(string Sender, string Content, DateTimeOffset Timestamp);
public record ConversationHistoryResponse(
    Guid Id,
    string UserId,
    DateTimeOffset StartedAt,
    List<MessageResponse> Messages);

public static class ConversationEndpoints
{
    /// <summary>
    /// Task 8.2: Start a new conversation — starts Marten event stream.
    /// </summary>
    [WolverinePost("/chat/{userId}")]
    public static (ConversationResponse, IStartStream) StartConversation(string userId, StartConversationCommand _)
    {
        var conversationId = Guid.NewGuid();
        var evt = new ConversationStarted(conversationId, userId, DateTimeOffset.UtcNow);

        return (
            new ConversationResponse(conversationId, userId, evt.StartedAt, 0),
            MartenOps.StartStream<Conversation>(conversationId, evt));
    }

    /// <summary>
    /// Task 8.3: Send message — appends UserMessageReceived, routes to Copilot, streams via SignalR.
    /// </summary>
    [WolverinePost("/chat/{userId}/message/{id}")]
    public static async Task<IResult> SendMessage(
        string userId,
        SendMessageCommand command,
        [Aggregate] Conversation conversation,
        CopilotSessionManager sessionManager,
        SessionEventForwarder eventForwarder,
        AuditEventHandler auditHandler,
        IDocumentSession session,
        IServiceProvider services)
    {
        var conversationId = conversation.Id;

        // Append user message to stream
        session.Events.Append(conversationId,
            new UserMessageReceived(conversationId, command.Content, DateTimeOffset.UtcNow));

        // Create Copilot session with tools registered
        var tools = new List<AIFunction>
        {
            PolicyTools.CreateLookupPolicyTool(services, userId),
            RiskEventTools.CreateReportRiskEventTool(services, userId),
            GuidanceTools.CreateAnalyzeCoverageTool(services, userId),
            GuidanceTools.CreateGenerateGuidanceTool(services, userId)
        };

        var config = new SessionConfig
        {
            SystemMessage = new SystemMessageConfig { Content = SystemPrompts.InsuranceAdvisor },
            SessionId = $"chat-{conversationId}",
            Tools = tools,
            OnPermissionRequest = (_, _) => Task.FromResult(new PermissionRequestResult { Kind = PermissionRequestResultKind.Approved })
        };

        var copilotSession = await sessionManager.AcquireSessionAsync(config);

        // Subscribe to events for streaming and audit
        eventForwarder.Subscribe(copilotSession, conversationId.ToString());
        auditHandler.Subscribe(copilotSession, conversationId.ToString(), sessionManager.ActiveSessionId!);

        // Send message to Copilot and get response
        var response = await copilotSession.SendAndWaitAsync(new MessageOptions { Prompt = command.Content });
        var responseContent = response?.Data?.Content ?? "";

        // Append bot response to stream
        var metadata = new ResponseMetadata(
            sessionManager.ActiveSessionId,
            ToolInvocations: null,
            PolicyKnowledgeIds: null);

        session.Events.Append(conversationId,
            new BotResponseGenerated(conversationId, responseContent, metadata, DateTimeOffset.UtcNow));

        return Results.Ok(new MessageResponse("bot", responseContent, DateTimeOffset.UtcNow));
    }

    /// <summary>
    /// Task 8.6: Get conversation history.
    /// </summary>
    [WolverineGet("/chat/{userId}/history")]
    public static async Task<IReadOnlyList<ConversationHistoryResponse>> GetHistory(
        string userId, IQuerySession session)
    {
        var conversations = await session.Query<Conversation>()
            .Where(x => x.UserId == userId)
            .ToListAsync();

        return conversations.Select(c => new ConversationHistoryResponse(
            c.Id,
            c.UserId,
            c.StartedAt,
            c.Messages.Select(m => new MessageResponse(m.Sender, m.Content, m.Timestamp)).ToList()))
            .ToList();
    }
}
