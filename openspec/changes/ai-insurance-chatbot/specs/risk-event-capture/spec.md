## ADDED Requirements

### Requirement: Report Risk Event
The system SHALL allow a policyholder to report a risk event (incident) through the chat interface. A RiskEvent entity SHALL be created to track the incident independently of individual conversation messages.

#### Scenario: Policyholder reports a risk event
- **WHEN** a policyholder sends a message indicating a risk event has occurred (e.g., "I was in a car accident")
- **THEN** the system SHALL create a RiskEvent record, classify the incident type, and emit a RiskEventReported event

#### Scenario: Risk event associated with policy
- **WHEN** a RiskEvent is created
- **THEN** the system SHALL associate it with at least one of the policyholder's PolicyKnowledge records

### Requirement: Describe Risk Event Details
The system SHALL collect additional details about the risk event through conversational follow-up questions, including when the event occurred, where, and what happened.

#### Scenario: Event details collected through conversation
- **WHEN** a RiskEventReported event occurs
- **THEN** the system SHALL ask follow-up questions to capture incident details (time, location, circumstances) and emit a RiskEventDescribed event when sufficient details are gathered

#### Scenario: Partial details accepted
- **WHEN** the policyholder provides incomplete event details but enough for initial guidance
- **THEN** the system SHALL proceed with available details and note which details are missing

### Requirement: Classify Incident Type
The system SHALL classify the reported risk event into an incident type (e.g., vehicle collision, property damage, theft, medical emergency, liability event). The classification SHALL be used to match against relevant policy coverage areas.

#### Scenario: Automatic incident classification
- **WHEN** a policyholder describes their risk event
- **THEN** the system SHALL classify the incident into one or more predefined incident types

#### Scenario: Ambiguous incident type
- **WHEN** the system cannot confidently classify the incident type
- **THEN** the system SHALL ask the policyholder clarifying questions to narrow the classification

### Requirement: RiskEvent Persistence Across Conversations
A RiskEvent SHALL persist independently of conversation sessions. The same RiskEvent MUST be accessible across multiple conversation sessions if the policyholder returns to discuss the same incident.

#### Scenario: Returning to an existing risk event
- **WHEN** a policyholder starts a new conversation and references a previously reported incident
- **THEN** the system SHALL link the new conversation to the existing RiskEvent record rather than creating a duplicate

### Requirement: Trigger Coverage Analysis
The system SHALL automatically trigger coverage analysis when a risk event has been sufficiently described, without requiring manual user action.

#### Scenario: Automatic analysis after description
- **WHEN** a RiskEventDescribed event occurs
- **THEN** the system SHALL automatically trigger the AnalyzeCoverage command against the associated PolicyKnowledge
