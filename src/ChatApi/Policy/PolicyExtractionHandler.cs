using ChatApi.Copilot;
using GitHub.Copilot.SDK;
using Marten;

namespace ChatApi.Policy;

/// <summary>
/// Wolverine handler for PolicyDocumentUploaded events (forwarded by EventForwardingToWolverine).
/// Creates a dedicated Copilot extraction session to parse the policy document.
/// </summary>
public static class PolicyExtractionHandler
{
    public static async Task Handle(
        PolicyDocumentUploaded evt,
        IDocumentSession session,
        CopilotSessionManager sessionManager,
        ILogger logger)
    {
        logger.LogInformation(
            "Starting extraction for document {DocumentId} uploaded by user {UserId}",
            evt.DocumentId, evt.UserId);

        try
        {
            // Create dedicated extraction session with specialized prompt
            var config = new SessionConfig
            {
                SystemMessage = new SystemMessageConfig { Content = SystemPrompts.PolicyExtraction },
                SessionId = $"extraction-{evt.DocumentId}",
                OnPermissionRequest = (_, _) => Task.FromResult(new PermissionRequestResult { Kind = PermissionRequestResultKind.Approved })
            };

            var copilotSession = await sessionManager.AcquireSessionAsync(config);

            // Send document for extraction via Copilot SDK
            // In production: the actual file bytes would be attached
            var response = await copilotSession.SendAndWaitAsync(new MessageOptions
            {
                Prompt = $"Extract all structured insurance policy data from this document: {evt.FileName}. " +
                    "Return JSON with coverages, exclusions, deductibles, limits, and claim procedures."
            });
            var responseContent = response?.Data?.Content ?? "";

            await sessionManager.ReleaseSessionAsync();

            // Start PolicyKnowledge stream with extraction results
            // In production: parse the Copilot response JSON into structured objects
            var knowledgeId = Guid.NewGuid();
            session.Events.StartStream<PolicyKnowledge>(knowledgeId,
                new StructuredDataExtracted(
                    evt.DocumentId,
                    evt.UserId,
                    Coverages: [],
                    Exclusions: [],
                    Deductibles: [],
                    Limits: [],
                    Procedures: []),
                new ExtractionConfidenceScored(evt.DocumentId, new ConfidenceScore(0.85)),
                new PolicySummaryGenerated(evt.DocumentId, "Policy summary pending full extraction."));

            // Mark the policy document extraction as complete
            session.Events.Append(evt.DocumentId,
                new OCRExtractionCompleted(evt.DocumentId, responseContent));

            logger.LogInformation(
                "Extraction completed for document {DocumentId}, created knowledge {KnowledgeId}",
                evt.DocumentId, knowledgeId);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Extraction failed for document {DocumentId}", evt.DocumentId);

            session.Events.Append(evt.DocumentId,
                new OCRExtractionFailed(evt.DocumentId, ex.Message));
        }
    }
}
