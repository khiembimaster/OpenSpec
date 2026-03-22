## ADDED Requirements

### Requirement: Upload Policy Document
The system SHALL allow a policyholder to upload an insurance policy document in PDF or image format (JPEG, PNG). The upload SHALL create a PolicyDocument entity associated with the authenticated user. The system SHALL enforce a maximum file size of 20MB per document.

#### Scenario: Successful PDF upload
- **WHEN** a policyholder uploads a valid PDF file under 20MB
- **THEN** the system SHALL create a PolicyDocument record, store the file, and emit a PolicyDocumentUploaded event

#### Scenario: Successful image upload
- **WHEN** a policyholder uploads a valid JPEG or PNG image under 20MB
- **THEN** the system SHALL create a PolicyDocument record, store the file, and emit a PolicyDocumentUploaded event

#### Scenario: Unsupported file format rejected
- **WHEN** a policyholder uploads a file that is not PDF, JPEG, or PNG
- **THEN** the system SHALL reject the upload with a clear error message indicating supported formats

#### Scenario: File size limit exceeded
- **WHEN** a policyholder uploads a file exceeding 20MB
- **THEN** the system SHALL reject the upload with an error message indicating the size limit

### Requirement: Track Upload Progress
The system SHALL provide upload progress feedback to the policyholder during document upload, including percentage complete.

#### Scenario: Progress updates during upload
- **WHEN** a policyholder initiates a document upload
- **THEN** the system SHALL emit progress updates at regular intervals until the upload completes or fails

### Requirement: Trigger Extraction Pipeline on Upload
The system SHALL automatically initiate the text extraction pipeline when a PolicyDocument is successfully uploaded, without requiring manual user action.

#### Scenario: Automatic extraction after upload
- **WHEN** a PolicyDocumentUploaded event occurs
- **THEN** the system SHALL automatically trigger the ExtractPolicyText command

### Requirement: Retry Failed Upload
The system SHALL allow a policyholder to retry uploading a document after a previous upload attempt fails.

#### Scenario: Retry after upload failure
- **WHEN** a policyholder retries an upload after a previous failure
- **THEN** the system SHALL accept the new upload and create a new PolicyDocument record
