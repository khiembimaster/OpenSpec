## ADDED Requirements

### Requirement: Extract Text via OCR
The system SHALL extract text from uploaded policy documents using an OCR/Document Intelligence service. The extraction SHALL handle both digital PDFs (text-layer extraction) and scanned documents (image-based OCR).

#### Scenario: Successful text extraction from digital PDF
- **WHEN** a PolicyDocumentUploaded event occurs for a digital PDF with an embedded text layer
- **THEN** the system SHALL extract the full text content and emit an OCRExtractionCompleted event

#### Scenario: Successful text extraction from scanned document
- **WHEN** a PolicyDocumentUploaded event occurs for a scanned PDF or image
- **THEN** the system SHALL perform OCR to extract text and emit an OCRExtractionCompleted event

#### Scenario: Extraction failure
- **WHEN** the OCR service fails to extract text (corrupted file, unreadable scan)
- **THEN** the system SHALL emit an OCRExtractionFailed event and notify the policyholder with guidance to re-upload a clearer document

### Requirement: Extract Structured Policy Data
The system SHALL parse extracted text into structured policy knowledge including: coverage items, exclusions, deductibles, limits, and claim procedures. Each extracted item SHALL reference its source page and section in the original document.

#### Scenario: Successful structured data extraction
- **WHEN** an OCRExtractionCompleted event occurs
- **THEN** the system SHALL use an LLM to extract structured data (coverages, exclusions, deductibles, limits, claim procedures) and emit a StructuredDataExtracted event

#### Scenario: Ambiguous clause detected
- **WHEN** the extraction pipeline encounters a policy clause that is genuinely ambiguous or contradictory
- **THEN** the system SHALL flag the clause as ambiguous in the PolicyKnowledge and emit an AmbiguousClauseDetected event

### Requirement: Score Extraction Confidence
The system SHALL assign a confidence score to the extracted PolicyKnowledge. The confidence score SHALL reflect the overall quality and reliability of the extraction output.

#### Scenario: High confidence extraction
- **WHEN** structured data is extracted and the confidence score is above the configured threshold (default 0.8)
- **THEN** the system SHALL mark the PolicyKnowledge as reliable and make it available for guidance generation

#### Scenario: Low confidence extraction
- **WHEN** structured data is extracted and the confidence score is at or below the threshold
- **THEN** the system SHALL mark the PolicyKnowledge as low-confidence and include a warning when this data is used in guidance responses

### Requirement: Generate Policy Summary
The system SHALL generate a plain-language summary of the parsed policy, including key coverage areas, notable exclusions, deductible amounts, and coverage limits. The summary SHALL be understandable by a non-expert user.

#### Scenario: Summary generation after extraction
- **WHEN** an ExtractionConfidenceScored event occurs
- **THEN** the system SHALL generate a human-readable policy summary and emit a PolicySummaryGenerated event

#### Scenario: Summary includes source references
- **WHEN** a policy summary is generated
- **THEN** each summary item SHALL reference the source section in the original policy document

### Requirement: PolicyKnowledge Must Reference Source Document
Every PolicyKnowledge entity MUST maintain a reference to its parent PolicyDocument. PolicyKnowledge SHALL NOT exist independently of a PolicyDocument.

#### Scenario: PolicyKnowledge linked to document
- **WHEN** PolicyKnowledge is created from structured data extraction
- **THEN** the PolicyKnowledge record SHALL contain a reference to the originating PolicyDocument ID

### Requirement: Handle Unrecognized Document Format
The system SHALL detect and reject documents that appear to be insurance-related but use an unsupported or unrecognizable internal format.

#### Scenario: Unrecognized format during parsing
- **WHEN** the extraction pipeline cannot parse the document structure despite successful OCR
- **THEN** the system SHALL emit an UnrecognizedFormatDetected event and notify the policyholder that the policy format is not supported
