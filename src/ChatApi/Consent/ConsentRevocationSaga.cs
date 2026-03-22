using ChatApi.Conversations;
using ChatApi.Policy;
using Marten;
using Wolverine;

namespace ChatApi.Consent;

// Saga cascade commands
public record DeletePolicyData(Guid SagaId, string UserId);
public record ScrubConversationHistory(Guid SagaId, string UserId);
public record AnonymizeAuditLogs(Guid SagaId, string UserId);

// Saga cascade completion messages
public record PolicyDataDeleted(Guid SagaId, string UserId);
public record ConversationHistoryScrubbed(Guid SagaId, string UserId);
public record AuditLogsAnonymized(Guid SagaId, string UserId);

public class ConsentRevocationSaga : Saga
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public bool IsPolicyDataDeleted { get; set; }
    public bool IsConversationsScrubbed { get; set; }

    public DeletePolicyData Start(UserConsentRevoked evt)
    {
        UserId = evt.UserId;
        return new DeletePolicyData(Id, evt.UserId);
    }

    public ScrubConversationHistory Handle(PolicyDataDeleted evt)
    {
        IsPolicyDataDeleted = true;
        return new ScrubConversationHistory(Id, evt.UserId);
    }

    public AnonymizeAuditLogs Handle(ConversationHistoryScrubbed evt)
    {
        IsConversationsScrubbed = true;
        return new AnonymizeAuditLogs(Id, evt.UserId);
    }

    public void Handle(AuditLogsAnonymized evt)
    {
        MarkCompleted();
    }
}

// Cascade command handlers
public static class ConsentCascadeHandlers
{
    public static PolicyDataDeleted Handle(DeletePolicyData command, IDocumentSession session)
    {
        session.DeleteWhere<PolicyDocument>(x => x.UserId == command.UserId);
        session.DeleteWhere<PolicyKnowledge>(x => x.UserId == command.UserId);
        return new PolicyDataDeleted(command.SagaId, command.UserId);
    }

    public static ConversationHistoryScrubbed Handle(ScrubConversationHistory command, IDocumentSession session)
    {
        session.DeleteWhere<Conversation>(x => x.UserId == command.UserId);
        return new ConversationHistoryScrubbed(command.SagaId, command.UserId);
    }

    public static AuditLogsAnonymized Handle(AnonymizeAuditLogs command, IDocumentSession session)
    {
        var audits = session.Query<ConsentAuditDocument>()
            .Where(x => x.UserId == command.UserId)
            .ToList();

        foreach (var audit in audits)
        {
            audit.UserId = "anonymized";
            audit.Anonymized = true;
            session.Store(audit);
        }

        return new AuditLogsAnonymized(command.SagaId, command.UserId);
    }
}
