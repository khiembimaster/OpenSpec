## ADDED Requirements

### Requirement: Grant Consent for Policy Data Retention
The system SHALL require explicit user consent before retaining uploaded policy documents and extracted PolicyKnowledge. Consent MUST be granted before the extraction pipeline proceeds.

#### Scenario: Consent granted during first upload
- **WHEN** a policyholder uploads their first policy document
- **THEN** the system SHALL present a consent request explaining what data will be stored and how it will be used, and SHALL NOT proceed with data retention until consent is granted

#### Scenario: Consent already granted
- **WHEN** a policyholder uploads additional documents and consent has already been granted
- **THEN** the system SHALL proceed without re-requesting consent

### Requirement: Revoke Consent and Trigger Data Deletion
The system SHALL allow a policyholder to revoke their consent at any time. Revocation MUST trigger a complete data deletion cascade across all contexts that hold the policyholder's policy data and derived content.

#### Scenario: Consent revocation triggers deletion
- **WHEN** a policyholder revokes consent
- **THEN** the system SHALL emit a UserConsentRevoked event, delete all PolicyDocuments and PolicyKnowledge, scrub conversation history of policy-derived content, and emit an AuditLogRecorded event

#### Scenario: Deletion cascade across contexts
- **WHEN** a UserConsentRevoked event is processed
- **THEN** the Policy Understanding context SHALL delete PolicyDocuments and PolicyKnowledge, AND the Conversation Management context SHALL scrub conversations of any content derived from or quoting policy data

### Requirement: Present Disclaimer Before AI Guidance
The system SHALL present a disclaimer before any AI-generated guidance is shown to the policyholder. The disclaimer MUST state that the chatbot provides informational guidance only, not professional insurance or legal advice.

#### Scenario: Disclaimer shown before first guidance
- **WHEN** a policyholder receives AI-generated guidance for the first time in a session
- **THEN** the system SHALL present an acknowledgeable disclaimer before showing the guidance content

#### Scenario: Disclaimer attached to all guidance responses
- **WHEN** any AI-generated guidance response is delivered
- **THEN** the response SHALL include a brief disclaimer footer

### Requirement: Audit Trail for AI Guidance
The system SHALL maintain an audit log of all AI-generated guidance responses, including the policy sections referenced, the risk event details used, and the timestamp. The audit log MUST be retained even after consent revocation (anonymized).

#### Scenario: Guidance event logged
- **WHEN** a GuidanceResponse is generated and delivered
- **THEN** the system SHALL record an audit log entry with the guidance content, referenced policy sections, risk event ID, and timestamp

#### Scenario: Audit logs survive consent revocation
- **WHEN** a policyholder revokes consent and data is deleted
- **THEN** the system SHALL anonymize audit log entries (remove personally identifiable information) but SHALL retain them for compliance purposes

### Requirement: View Consent Status
The system SHALL allow a policyholder to view their current consent status and understand what data is being retained.

#### Scenario: Consent status displayed
- **WHEN** a policyholder navigates to their privacy settings
- **THEN** the system SHALL display their current consent status, what data is stored, and an option to revoke consent

### Requirement: Schedule Data Retention Limits
The system SHALL enforce data retention limits as configured. Policy data that exceeds the retention period SHALL be automatically deleted, with the policyholder notified before deletion.

#### Scenario: Retention period exceeded
- **WHEN** stored policy data reaches the configured retention limit
- **THEN** the system SHALL notify the policyholder and schedule automatic deletion unless they re-confirm retention
