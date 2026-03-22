namespace ChatApi.Policy;

// Value Objects
public record FileMetadata(string Format, long SizeBytes, DateTimeOffset UploadTimestamp);

public enum ExtractionStatus { Pending, Processing, Completed, Failed }

// Domain Events
public record PolicyDocumentUploaded(Guid DocumentId, string UserId, FileMetadata Metadata, string FileName);
public record OCRExtractionCompleted(Guid PolicyDocumentId, string ExtractedText);
public record OCRExtractionFailed(Guid PolicyDocumentId, string Reason);

// Aggregate
public class PolicyDocument
{
    public Guid Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public FileMetadata? Metadata { get; set; }
    public string FileName { get; set; } = string.Empty;
    public ExtractionStatus Status { get; set; } = ExtractionStatus.Pending;
    public string? ExtractedText { get; set; }
    public string? FailureReason { get; set; }

    public void Apply(PolicyDocumentUploaded evt)
    {
        UserId = evt.UserId;
        Metadata = evt.Metadata;
        FileName = evt.FileName;
        Status = ExtractionStatus.Pending;
    }

    public void Apply(OCRExtractionCompleted evt)
    {
        Status = ExtractionStatus.Completed;
        ExtractedText = evt.ExtractedText;
    }

    public void Apply(OCRExtractionFailed evt)
    {
        Status = ExtractionStatus.Failed;
        FailureReason = evt.Reason;
    }
}
