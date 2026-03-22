using Marten;
using Wolverine.Http;
using Wolverine.Marten;

namespace ChatApi.Policy;

// Commands
public record UploadPolicyDocumentCommand(string UserId, string FileName, string Format, long SizeBytes);
public record RetryUploadCommand(string UserId, string FileName, string Format, long SizeBytes);

// Responses
public record PolicyDocumentResponse(Guid Id, string UserId, string FileName, ExtractionStatus Status);
public record PolicyListResponse(List<PolicyWithKnowledge> Policies);
public record PolicyWithKnowledge(PolicyDocumentResponse Document, PolicyKnowledge? Knowledge);

public static class PolicyEndpoints
{
    private static readonly HashSet<string> SupportedFormats =
        ["application/pdf", "image/jpeg", "image/png"];
    private const long MaxFileSizeBytes = 20 * 1024 * 1024; // 20MB

    [WolverinePost("/policies/upload")]
    public static IResult Upload(UploadPolicyDocumentCommand command, IDocumentSession session)
    {
        if (!SupportedFormats.Contains(command.Format.ToLowerInvariant()))
            return Results.Problem(
                detail: "Unsupported file format. Supported formats: PDF, JPEG, PNG.",
                statusCode: 400);

        if (command.SizeBytes > MaxFileSizeBytes)
            return Results.Problem(
                detail: "File size exceeds the 20MB limit.",
                statusCode: 400);

        var docId = Guid.NewGuid();
        session.Events.StartStream<PolicyDocument>(docId,
            new PolicyDocumentUploaded(
                docId,
                command.UserId,
                new FileMetadata(command.Format, command.SizeBytes, DateTimeOffset.UtcNow),
                command.FileName));

        return Results.Created($"/policies/{docId}",
            new PolicyDocumentResponse(docId, command.UserId, command.FileName, ExtractionStatus.Pending));
    }

    [WolverinePost("/policies/retry")]
    public static IResult Retry(RetryUploadCommand command, IDocumentSession session)
    {
        if (!SupportedFormats.Contains(command.Format.ToLowerInvariant()))
            return Results.Problem(detail: "Unsupported file format.", statusCode: 400);

        if (command.SizeBytes > MaxFileSizeBytes)
            return Results.Problem(detail: "File size exceeds the 20MB limit.", statusCode: 400);

        var docId = Guid.NewGuid();
        session.Events.StartStream<PolicyDocument>(docId,
            new PolicyDocumentUploaded(
                docId,
                command.UserId,
                new FileMetadata(command.Format, command.SizeBytes, DateTimeOffset.UtcNow),
                command.FileName));

        return Results.Created($"/policies/{docId}",
            new PolicyDocumentResponse(docId, command.UserId, command.FileName, ExtractionStatus.Pending));
    }

    [WolverineGet("/policies/{userId}")]
    public static async Task<PolicyListResponse> ListPolicies(string userId, IQuerySession session)
    {
        var documents = await session.Query<PolicyDocument>()
            .Where(x => x.UserId == userId)
            .ToListAsync();

        var knowledge = await session.Query<PolicyKnowledge>()
            .Where(x => x.UserId == userId)
            .ToListAsync();

        var policies = documents.Select(doc =>
        {
            var pk = knowledge.FirstOrDefault(k => k.PolicyDocumentId == doc.Id);
            return new PolicyWithKnowledge(
                new PolicyDocumentResponse(doc.Id, doc.UserId, doc.FileName, doc.Status),
                pk);
        }).ToList();

        return new PolicyListResponse(policies);
    }
}
