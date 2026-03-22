using ChatApi.Hubs;
using GitHub.Copilot.SDK;
using Microsoft.AspNetCore.SignalR;

namespace ChatApi.Copilot;

public class SessionEventForwarder(IHubContext<ChatHub> hubContext, ILogger<SessionEventForwarder> logger)
{
    public void Subscribe(CopilotSession session, string conversationId)
    {
        session.On(ev =>
        {
            if (ev is AssistantMessageDeltaEvent deltaEvent)
            {
                _ = hubContext.Clients.Group(conversationId)
                    .SendAsync("ReceiveMessageDelta", new
                    {
                        conversationId,
                        deltaContent = deltaEvent.Data.DeltaContent
                    });
            }

            if (ev is SessionIdleEvent)
            {
                _ = hubContext.Clients.Group(conversationId)
                    .SendAsync("MessageComplete", new { conversationId });
            }

            if (ev is SessionErrorEvent errorEvent)
            {
                logger.LogError("Copilot session error for conversation {ConversationId}: {ErrorType}: {Message}",
                    conversationId, errorEvent.Data?.ErrorType, errorEvent.Data?.Message);
                _ = hubContext.Clients.Group(conversationId)
                    .SendAsync("MessageError", new
                    {
                        conversationId,
                        error = "An error occurred while generating the response."
                    });
            }
        });
    }
}
