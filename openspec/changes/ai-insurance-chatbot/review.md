## Domain Model Review

- [x] All aggregates from EventStorming have clear consistency boundaries — PolicyDocument (raw upload/extraction), PolicyKnowledge (structured data), RiskEvent (incident), GuidanceResponse (AI steps), Conversation (chat messages), ChatSession (connection/sync), ConsentRecord (consent lifecycle)
- [x] Aggregate invariants are explicit and testable — each aggregate lists invariants (e.g., PolicyKnowledge must carry confidence score, GuidanceResponse must include disclaimer, ConsentRecord must be explicitly granted before retention)
- [x] No missing domain events in the event flow — all five timeline flows (upload, failure, risk guidance, Q&A, consent revocation) have complete event chains
- [x] Commands map to exactly one aggregate — verified across all aggregates; no command targets multiple aggregates
- [x] Policy triggers and effects are well-defined — all WHEN/THEN policies have clear trigger events and resulting commands (e.g., WHEN PolicyDocumentUploaded THEN extract via Copilot session)

## Spec Coverage

- [x] Every aggregate from EventStorming has a corresponding spec file — 7 aggregates mapped to 7 spec files via Capability Mapping table
- [x] Every policy has at least one spec requirement — extraction pipeline policies covered in policy-parsing, disclaimer policies in user-consent, offline policies in chat-session, confusion detection in chat-conversation
- [x] Domain events are covered by WHEN/THEN scenarios — each spec file includes scenario-driven requirements with WHEN/THEN format matching EventStorming events
- [ ] No EventStorming hotspots left unresolved without justification — see Hotspot Resolution section below; extraction confidence threshold and offline guidance quality still need concrete decisions before implementation

## Design Alignment

- [x] Service boundaries match bounded context boundaries — design uses A-Frame architecture (Wolverine + Marten) in a single Aspire-orchestrated ChatApi service for prototype; vertical slice organization per feature; Wolverine's transport abstraction provides clear path to split per bounded context with only configuration changes
- [x] Event contracts are versioned and well-defined — Marten event store persists all domain events in streams with built-in versioning; Wolverine's `EventForwardingToWolverine()` automatically routes events to handlers; Marten event upcasting handles schema evolution
- [x] Inter-context communication patterns are explicit — Marten events forwarded to Wolverine handlers for async cross-context flows; Copilot SDK tool invocations bridge AI reasoning to domain logic; Wolverine saga orchestrates multi-step processes (consent deletion cascade)
- [x] External system integrations have anti-corruption layers where needed — Copilot SDK interactions wrapped in CopilotSessionManager; tool definitions (AIFunctionFactory) serve as the anti-corruption layer between Copilot planning and domain services
- [x] LLM integration is abstracted for portability — all tools built on Microsoft.Extensions.AI (AIFunctionFactory), which works with both Copilot SDK and Semantic Kernel, providing a clean exit strategy
- [x] Persistence patterns aligned with domain model — Marten event sourcing maps naturally to EventStorming aggregates; `[Aggregate]` handler attribute auto-loads aggregate state from event stream; inline snapshots for read-heavy aggregates

## Security

- [x] Authentication and authorization checked for each command — ChatSession requires valid auth token; policy uploads and consent operations scoped to authenticated user
- [x] Data protection for sensitive domain events — consent-gated data retention; GDPR-compliant deletion cascade; audit logs anonymized on revocation; PII handling addressed in ConsentRecord aggregate
- [x] Input validation at aggregate boundary — file format validation (PDF/JPEG/PNG), file size limit (20MB), incident type classification validation, consent state validation before data retention
- [ ] Data residency evaluation needed — Copilot SDK routes LLM calls through GitHub infrastructure; for prototype this is acceptable, but production with GDPR/CCPA strict data residency needs will require evaluation of Copilot SDK data handling or switch to Azure OpenAI

## Performance

- [x] Event throughput and latency considered — design uses SignalR for streaming Copilot responses to mobile; Wolverine transactional outbox ensures reliable event delivery; offline queue-based sync for connectivity issues
- [x] Read model query performance acceptable — Marten inline snapshots for frequently-read aggregates (PolicyKnowledge, Conversation); pgvector for semantic search in lookup_policy tool; Redis for session and cache performance; Marten `Json.WriteById` streams raw JSON to HTTP response without deserialization overhead
- [x] No unbounded aggregates or event chains — Conversation messages are append-only but scoped per user with inline snapshotting; deletion cascades are bounded by user data scope via Wolverine saga with explicit step confirmation; event chains terminate (no circular triggers)

## Testing Strategy

- [x] Each EventStorming scenario maps to at least one test case — five timeline flows provide clear test scenarios; each spec requirement has WHEN/THEN scenarios that translate directly to test cases
- [x] Integration tests cover cross-context event flows — Wolverine + Marten integration enables full end-to-end testing via Alba: send HTTP request → verify events appended to Marten stream → verify Wolverine handlers triggered; `DisableAllExternalWolverineTransports()` + `RunWolverineInSoloMode()` for isolated test runs
- [x] Policy/saga testing strategy defined — ConsentRevocationSaga testable via Wolverine saga test harness; consent deletion cascade (delete policy data → scrub conversations → anonymize audit logs) has explicit multi-step scenarios; retry-sync saga for offline mode covered in ChatSession spec
- [x] Tool testing strategy — AIFunctionFactory tools can be tested independently of Copilot SDK by invoking the underlying functions directly with mock Marten sessions
- [x] Aggregate testing strategy — Marten event-sourced aggregates testable by replaying event sequences and asserting state; no database needed for pure aggregate logic tests

## Hotspot Resolution

- [ ] **Extraction confidence threshold** — **Resolution**: Design proposes default threshold of 0.8 but acknowledges it needs tuning with real policy documents. Spec requires confidence scoring on all PolicyKnowledge. *Recommendation*: Accept 0.8 as starting default; implement as configurable parameter; add telemetry to track extraction quality. Mark as resolved-for-prototype with post-launch tuning planned.

- [x] **"Not covered" guidance path** — **Resolution**: RiskEvent spec includes CoverageResult with explicit "notCovered" status. GuidanceResponse invariant requires policy section references and disclaimers. Design addresses this through analyze_coverage tool producing covered/notCovered/ambiguous results.

- [x] **Confusion detection reliability** — **Resolution**: Design delegates confusion detection to Copilot via system prompt instructions (conservative thresholds). Conversation spec includes the SimplifyResponse policy. Accepted trade-off: false positive (unnecessary simplification) is less harmful than false negative.

- [x] **Data deletion cascade completeness** — **Resolution**: User-consent spec explicitly defines cascade: PolicyDocuments deleted → PolicyKnowledge deleted → ConversationHistory scrubbed of policy-derived content → AuditLogs anonymized (not deleted). Wolverine saga orchestrates multi-step cascade with durable state and automatic retry.

- [ ] **Vision-based extraction vs dedicated OCR** — **New hotspot**: Copilot SDK file attachments replace Azure Document Intelligence for the prototype. Known limitations: large documents may need page-level chunking, scanned/low-quality docs have lower accuracy, adversarial PDFs (font encoding tricks) are unhandled. *Recommendation*: Accept for prototype; track extraction failure rate; add Azure Document Intelligence as production upgrade path if needed.

- [ ] **Copilot SDK production readiness** — **New hotspot**: SDK is in Technical Preview with potential breaking changes. *Recommendation*: Accept for prototype; tools built on AIFunctionFactory (Microsoft.Extensions.AI) are portable to Semantic Kernel. Monitor SDK stability and plan migration if GA timeline is unclear.

- [ ] **Marten event store growth** — **New hotspot**: Event streams grow indefinitely without explicit management. Inline snapshotting mitigates read performance but storage grows. *Recommendation*: Accept for prototype; define event archival policy for completed conversations before production. Marten's async daemon can handle projection rebuilds if schema evolves.

- [ ] **Offline guidance quality** — **Resolution**: ChatSession spec states offline mode can only serve cached PolicyKnowledge. Design implements SQLite cache with timestamps. *Recommendation*: Accept stale-data warning approach for MVP — show cached guidance with "based on cached data" warning; queue full re-analysis for when online. Mark as resolved-for-MVP.
