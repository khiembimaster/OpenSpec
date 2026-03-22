## 1. Project Setup & A-Frame Infrastructure

- [x] 1.1 Create .NET Aspire solution: AppHost, ChatApi (ASP.NET Minimal API + Wolverine HTTP), ServiceDefaults
- [x] 1.2 Configure Aspire AppHost: PostgreSQL with pgvector extension, Redis cache, ChatApi project reference
- [x] 1.3 Add Wolverine, WolverineFx.Http, Marten, Wolverine.Marten, GitHub.Copilot.SDK, and Microsoft.Extensions.AI packages to ChatApi
- [x] 1.4 Configure Marten: connection string from Aspire, `insurance` schema, async projections with async daemon enabled
- [x] 1.5 Configure Wolverine: `UseWolverine` with `AutoApplyTransactions()`, `AddWolverineHttp()`, `IntegrateWithWolverine()`, `EventForwardingToWolverine()`
- [x] 1.6 Map Wolverine endpoints: `app.MapWolverineEndpoints()`
- [x] 1.7 Initialize React Native mobile project with navigation and chat UI scaffold
- [x] 1.8 Set up SignalR hub in ChatApi for streaming chat responses to mobile

## 2. Copilot SDK Session Layer

- [ ] 2.1 Create CopilotClient singleton with lifecycle management (startup/shutdown in host)
- [ ] 2.2 Create CopilotSessionManager — single active session at a time; acquire/release pattern with session ID tracking
- [ ] 2.3 Define insurance advisor system prompt (persona, guardrails, disclaimer rules, tool-use requirements)
- [ ] 2.4 Implement session event handler — forward AssistantMessageDeltaEvent to SignalR hub for streaming
- [ ] 2.5 Implement audit event handler — capture tool.execution_start/complete events to audit log

## 3. User Management — ConsentRecord Aggregate

- [ ] 3.1 Create ConsentRecord aggregate with ConsentState value object (granted, revoked) and RetentionPolicy value object; implement `Apply` methods for event replay
- [ ] 3.2 Implement GrantConsent command as Wolverine HTTP endpoint (`[WolverinePost("/consent/grant")]`) — validate explicit consent, return UserConsentGranted event (appended to Marten stream)
- [ ] 3.3 Implement RevokeConsent command as Wolverine HTTP endpoint — return UserConsentRevoked event, triggers Wolverine saga for deletion cascade
- [ ] 3.4 Implement ConsentRevocationSaga (Wolverine saga) — orchestrate multi-step cascade: DeletePolicyData → ScrubConversationHistory → AnonymizeAuditLogs with durable state and retry
- [ ] 3.5 Implement audit log recording — Wolverine handler for consent events writes to audit log document; anonymized on revocation
- [ ] 3.6 Implement data retention scheduling — auto-delete after 1-day retention period (configurable); notification deferred to next phase
- [ ] 3.7 Build consent API endpoints: `[WolverineGet("/consent/status")]` reads ConsentRecord from Marten

## 4. Policy Understanding — PolicyDocument Aggregate & Extraction

- [ ] 4.1 Create PolicyDocument aggregate with FileMetadata and ExtractionStatus value objects; implement `Apply` methods for event sourcing via Marten
- [ ] 4.2 Implement UploadPolicyDocument as Wolverine HTTP endpoint (`[WolverinePost("/policies/upload")]`) — validate format (PDF/JPEG/PNG), enforce 20MB limit, return PolicyDocumentUploaded event via `MartenOps.StartStream<PolicyDocument>`; user can upload multiple policies
- [ ] 4.3 Implement RetryUpload command as Wolverine HTTP endpoint
- [ ] 4.4 Create extract_policy_data tool (AIFunctionFactory) — sends PDF to Copilot SDK as file attachment with extraction-specialized system prompt
- [ ] 4.5 Implement extraction handler: Wolverine handler for PolicyDocumentUploaded (forwarded by EventForwardingToWolverine) invokes extract_policy_data tool in a dedicated Copilot session
- [ ] 4.6 Parse extraction response into PolicyKnowledge aggregate — start new Marten event stream with StructuredDataExtracted, ExtractionConfidenceScored events
- [ ] 4.7 Implement ambiguous clause detection — flag unclear clauses with source references, append AmbiguousClauseDetected to stream
- [ ] 4.8 Generate embeddings for PolicyKnowledge chunks and store in pgvector
- [ ] 4.9 Build list-policies endpoint: `[WolverineGet("/policies/{userId}")]` — return all PolicyDocuments and their PolicyKnowledge for a user

## 5. Policy Understanding — lookup_policy Tool

- [ ] 5.1 Create lookup_policy tool (AIFunctionFactory) — semantic search over pgvector for relevant PolicyKnowledge chunks by user query; search across all user policies
- [ ] 5.2 Return matched chunks with content, source section, source page, confidence score, and originating policy ID
- [ ] 5.3 Register tool with Copilot sessions — system prompt enforces calling this before answering policy questions

## 6. Risk Event Guidance — RiskEvent Aggregate

- [ ] 6.1 Create RiskEvent aggregate with IncidentType, IncidentDetails, and CoverageResult value objects; implement `Apply` methods for Marten event sourcing
- [ ] 6.2 Create report_risk_event tool (AIFunctionFactory) — captures incident type, time, location, circumstances; associate with relevant policies; starts Marten event stream via `MartenOps.StartStream<RiskEvent>` with RiskEventReported event
- [ ] 6.3 Implement incident type classification within the tool (vehicle collision, property damage, theft, medical, liability) with ambiguity handling
- [ ] 6.4 Implement RiskEvent persistence across conversation sessions — use Marten `[Aggregate]` to load existing RiskEvent state for returning users

## 7. Risk Event Guidance — Coverage Analysis & Guidance

- [ ] 7.1 Create analyze_coverage tool (AIFunctionFactory) — match RiskEvent against PolicyKnowledge across user's policies, return covered/not_covered/ambiguous with policy section references and exclusions
- [ ] 7.2 Create generate_guidance tool (AIFunctionFactory) — produce ordered actionable steps based on coverage result and policy claim procedures, with policy references and mandatory disclaimers
- [ ] 7.3 Implement confidence passthrough — propagate PolicyKnowledge confidence into coverage and guidance quality indicators

## 8. Conversation Management — Conversation Aggregate

- [ ] 8.1 Create Conversation aggregate with Message and ResponseMetadata value objects; implement `Apply` methods for Marten event sourcing
- [ ] 8.2 Implement StartConversation as Wolverine HTTP endpoint (`[WolverinePost("/chat/{userId}")]`) — start Marten event stream with ConversationStarted event
- [ ] 8.3 Implement send-message endpoint (`[WolverinePost("/chat/{userId}/message")]`) — append UserMessageReceived to stream, route to Copilot session, stream response via SignalR, append BotResponseGenerated
- [ ] 8.4 Implement audit logging via Wolverine handler for BotResponseGenerated — capture tool invocations, Copilot session ID, policy knowledge IDs referenced
- [ ] 8.5 Implement UserConfusionDetected event — detect re-asked questions or confusion signals (delegated to Copilot via system prompt instructions)
- [ ] 8.6 Build conversation history endpoint: `[WolverineGet("/chat/{userId}/history")]` — query Marten for Conversation state

## 9. Conversation Management — ChatSession Aggregate

- [ ] 9.1 Create ChatSession aggregate with ConnectionState value object (online only for this phase)
- [ ] 9.2 Implement app session lifecycle — emit AppSessionStarted, validate auth token

## 10. Mobile UI

- [ ] 10.1 Build policy upload screen — file picker, camera capture, progress indicator, format/size validation feedback
- [ ] 10.2 Build policy list and summary viewer — display all user policies; show parsed coverage, exclusions, deductibles, limits from API
- [ ] 10.3 Build chat interface — message list, input, streaming bot responses via SignalR, disclaimer display
- [ ] 10.4 Build risk event reporting flow — incident description, follow-up questions, guidance step presentation
- [ ] 10.5 Build consent and privacy settings screen — consent status, data retention info, revoke option
- [ ] 10.6 Build conversation history screen — past conversations and guidance sessions
