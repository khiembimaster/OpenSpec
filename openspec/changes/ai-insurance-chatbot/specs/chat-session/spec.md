## ADDED Requirements

### Requirement: Manage Chat Sessions
The system SHALL manage ChatSession entities representing the technical connection between the mobile app and the backend. A ChatSession SHALL track authentication state, connection status, and sync state independently of domain Conversations.

#### Scenario: Session created on app open
- **WHEN** a policyholder opens the mobile app and authenticates
- **THEN** the system SHALL create or resume a ChatSession with a valid authentication token and emit an AppSessionStarted event

#### Scenario: Session expired
- **WHEN** a ChatSession's authentication token expires
- **THEN** the system SHALL require re-authentication before allowing further interaction

### Requirement: Cache Policy Data Locally
The system SHALL cache parsed PolicyKnowledge on the mobile device after a PolicySummaryGenerated event. The cached data SHALL enable limited offline functionality.

#### Scenario: Policy data cached after parsing
- **WHEN** a PolicySummaryGenerated event occurs
- **THEN** the system SHALL cache the PolicyKnowledge and summary on the local device and emit a PolicyCacheUpdated event

#### Scenario: Cache updated after re-parsing
- **WHEN** PolicyKnowledge is updated (e.g., re-upload and re-parse)
- **THEN** the system SHALL replace the local cache with the updated data

### Requirement: Sync Data Between Device and Server
The system SHALL synchronize conversation history and policy data between the mobile device and the backend server when connectivity is available.

#### Scenario: Successful sync
- **WHEN** the device has network connectivity and pending changes exist
- **THEN** the system SHALL synchronize data and emit a SyncCompleted event

#### Scenario: Sync failure with retry
- **WHEN** a sync attempt fails due to network issues
- **THEN** the system SHALL emit a SyncFailed event and queue an automatic retry with exponential backoff

### Requirement: Offline Mode
The system SHALL detect low-bandwidth or no-connectivity conditions and switch to offline mode. In offline mode, the system SHALL serve responses from cached PolicyKnowledge only and SHALL clearly indicate to the user that they are operating offline.

#### Scenario: Switch to offline mode
- **WHEN** the system detects that the device has no network connectivity or critically low bandwidth
- **THEN** the system SHALL activate offline mode, notify the policyholder, and limit responses to cached PolicyKnowledge

#### Scenario: Offline risk event guidance limitation
- **WHEN** a policyholder reports a risk event while in offline mode
- **THEN** the system SHALL provide basic guidance from cached data with a clear warning that full analysis requires connectivity, and queue the risk event for full processing when online

#### Scenario: Return to online mode
- **WHEN** network connectivity is restored
- **THEN** the system SHALL exit offline mode, trigger a data sync, and process any queued risk events
