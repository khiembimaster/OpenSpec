## ADDED Requirements

### Requirement: Analyze Coverage Against Policy
The system SHALL analyze whether a reported risk event is covered by the policyholder's insurance policy by matching the incident type and details against the structured PolicyKnowledge (coverages, exclusions, limits).

#### Scenario: Risk event is covered
- **WHEN** a RiskEventDescribed event triggers coverage analysis and the incident matches a coverage item in PolicyKnowledge
- **THEN** the system SHALL emit a CoverageAnalysisCompleted event indicating the event is covered, with references to the specific policy sections

#### Scenario: Risk event is not covered
- **WHEN** coverage analysis determines the incident is explicitly excluded or not covered
- **THEN** the system SHALL emit a CoverageAnalysisCompleted event with a "not covered" result, referencing the exclusion clause, and generate guidance that clearly communicates this to the policyholder

#### Scenario: Coverage is ambiguous
- **WHEN** coverage analysis cannot confidently determine coverage due to ambiguous policy language or low-confidence PolicyKnowledge
- **THEN** the system SHALL indicate the ambiguity in the result, flag the relevant clauses, and advise the policyholder to contact their insurer for confirmation

### Requirement: Check Exclusions
The system SHALL specifically check for policy exclusions that apply to the reported risk event and flag any that match.

#### Scenario: Exclusion applies to incident
- **WHEN** the coverage analysis identifies an exclusion that matches the incident circumstances
- **THEN** the system SHALL emit an ExclusionFlagged event and include the exclusion details in the guidance response

#### Scenario: No exclusions apply
- **WHEN** no exclusions match the incident
- **THEN** the system SHALL proceed with guidance generation without exclusion warnings

### Requirement: Generate Step-by-Step Guidance
The system SHALL generate an ordered list of actionable steps the policyholder should take in response to their risk event, based on the coverage analysis and policy claim procedures. Each step SHALL be clear, concise, and actionable.

#### Scenario: Guidance steps for covered event
- **WHEN** a CoverageAnalysisCompleted event indicates the event is covered
- **THEN** the system SHALL generate ordered guidance steps derived from the policy's claim procedures and best practices for the incident type, and emit a GuidanceStepGenerated event

#### Scenario: Guidance steps for non-covered event
- **WHEN** a CoverageAnalysisCompleted event indicates the event is not covered
- **THEN** the system SHALL generate guidance that clearly states non-coverage with reasoning, suggests alternative actions (e.g., contact insurer, check other policies), and emits a GuidanceStepGenerated event

### Requirement: Reference Policy Sections in Guidance
Every GuidanceResponse MUST reference the specific PolicyKnowledge sections and original policy sections that informed the guidance. This provides traceability and allows the policyholder to verify the advice.

#### Scenario: Guidance includes policy references
- **WHEN** guidance steps are generated
- **THEN** each step that references policy terms SHALL include the source section identifier from the original policy document

### Requirement: Attach Disclaimer to All Guidance
Every GuidanceResponse MUST include a disclaimer stating that the guidance is AI-generated, is not legal or professional insurance advice, and that the policyholder should contact their insurer or a professional for definitive answers.

#### Scenario: Disclaimer attached to guidance
- **WHEN** a GuidanceStepGenerated event occurs
- **THEN** the system SHALL attach a standard disclaimer to the guidance before presenting it to the policyholder

### Requirement: Handle Low-Confidence Policy Data in Guidance
When generating guidance based on PolicyKnowledge with a low confidence score, the system MUST disclose this to the policyholder and recommend verification with their insurer.

#### Scenario: Guidance from low-confidence data
- **WHEN** guidance is generated using PolicyKnowledge with a confidence score at or below the threshold
- **THEN** the guidance SHALL include a warning that the underlying policy data may be incomplete or inaccurate, and recommend contacting the insurer to verify coverage
