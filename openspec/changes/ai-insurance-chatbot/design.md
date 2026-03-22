## Context

This is a greenfield prototype for the AI Insurance Chatbot — a mobile application that helps policyholders understand their insurance policies and receive instant, policy-specific guidance when risk events occur. There is no existing codebase or system to integrate with.

The EventStorming session identified four bounded contexts: Policy Understanding, Risk Event Guidance, Conversation Management, and User Management. The domain model centers on seven aggregates with clear event-driven interactions between contexts.

The prototype prioritizes speed-to-working-software and minimal infrastructure. It uses the A-Frame Architecture (Wolverine + Marten + ASP.NET Minimal API) with .NET Aspire for service orchestration and GitHub Copilot SDK as the sole AI layer — eliminating all Azure AI service dependencies.

**Constraints:**
- Prototype scope: no claim submission, no insurer-side workflows
- Must handle sensitive policy data (PII, financial data) with proper consent and retention controls
- Must work on mobile with unreliable network connectivity
- AI-generated guidance must always carry disclaimers and audit trails
- GitHub Copilot SDK is in Technical Preview — production readiness will require re-evaluation

**Stakeholders:** End-user policyholders (mobile), development team, compliance/legal review

## Goals / Non-Goals

**Goals:**
- Deliver a working mobile app with policy upload, parsing, Q&A, and risk-event guidance
- Implement A-Frame architecture (Wolverine + Marten) aligned with bounded context boundaries, hosted in .NET Aspire
- Ensure compliance: consent management, disclaimers, audit trails, data deletion cascades
- Defer full offline mode (keep simple or unsupported in this phase)
- Achieve reliable policy parsing with confidence scoring and ambiguity detection
- Minimize infrastructure dependencies — zero Azure AI services for the prototype

**Non-Goals:**
- Claim submission or tracking
- Insurer-facing admin panel or dashboard
- Multi-language policy support (MVP is English only)
- Integration with insurer backend systems
- Real-time video or voice chat
- Policy comparison across multiple insurers
- MCP server extraction (future iteration)
- Production-grade LLM provider (Copilot SDK is Technical Preview)
- Multi-agent workflows (Wolverine saga support is sufficient for prototype)

## Domain Model

### Aggregate: PolicyDocument
- **Root entity**: PolicyDocument
- **Value objects**: FileMetadata (format, size, uploadTimestamp), ExtractionStatus (pending, processing, completed, failed)
- **Invariants**: Must be a supported format (PDF, JPEG, PNG). Max 20MB. One upload = one PolicyDocument.
- **Events produced**: PolicyDocumentUploaded, OCRExtractionCompleted, OCRExtractionFailed

### Aggregate: PolicyKnowledge
- **Root entity**: PolicyKnowledge
- **Value objects**: CoverageItem (name, description, sourceSection), Exclusion (name, description, sourceSection), Deductible (amount, currency, applicability), CoverageLimit (amount, currency, scope), ClaimProcedure (steps, sourceSection), ConfidenceScore (value, threshold), AmbiguousClause (clauseText, sourceSection, reason)
- **Invariants**: Must always carry a confidence score. Coverage items must reference source page/section. Cannot exist without a parent PolicyDocument.
- **Events produced**: StructuredDataExtracted, ExtractionConfidenceScored, PolicySummaryGenerated, AmbiguousClauseDetected, UnrecognizedFormatDetected

### Aggregate: RiskEvent
- **Root entity**: RiskEvent
- **Value objects**: IncidentType (classification enum), IncidentDetails (time, location, circumstances), CoverageResult (covered, notCovered, ambiguous, referencedSections)
- **Invariants**: Must be associated with at least one PolicyKnowledge. Must have an incident type classification. Persists across conversation sessions.
- **Events produced**: RiskEventReported, RiskEventDescribed, CoverageAnalysisCompleted, ExclusionFlagged

### Aggregate: GuidanceResponse
- **Root entity**: GuidanceResponse
- **Value objects**: GuidanceStep (order, instruction, policyReference), Disclaimer (text, type)
- **Invariants**: Must reference PolicyKnowledge sections used. Must include a disclaimer. Steps must be ordered and actionable.
- **Events produced**: GuidanceStepGenerated, DisclaimerAttached

### Aggregate: Conversation
- **Root entity**: Conversation
- **Value objects**: Message (sender, content, timestamp, metadata), ResponseMetadata (copilotSessionId, toolInvocations, policyKnowledgeIds)
- **Invariants**: Belongs to exactly one user. Messages are append-only. Bot responses must be traceable to Copilot session and tools used.
- **Events produced**: ConversationStarted, UserMessageReceived, BotResponseGenerated, UserConfusionDetected, GuidanceCompleted
- **Marten event stream**: Event-sourced via Marten; Wolverine `[Aggregate]` handler loads current state from stream

### Aggregate: ChatSession
- **Root entity**: ChatSession
- **Value objects**: ConnectionState (online, offline, syncing), SyncState (pending, completed, failed, retryQueued)
- **Invariants**: Must have a valid authentication token. Offline mode can only serve cached PolicyKnowledge.
- **Events produced**: AppSessionStarted, SyncCompleted, SyncFailed, PolicyCacheUpdated, LowBandwidthDetected

### Aggregate: ConsentRecord
- **Root entity**: ConsentRecord
- **Value objects**: ConsentState (granted, revoked), ConsentTimestamp, RetentionPolicy (duration, autoDeleteEnabled)
- **Invariants**: Consent must be explicitly granted before policy data is retained. Revocation triggers complete data deletion cascade. All consent changes must be audit-logged.
- **Events produced**: UserConsentGranted, UserConsentRevoked, PolicyDataDeleted, ConversationHistoryScrubbed, AuditLogRecorded

## Decisions

### 1. Mobile Framework: React Native

React Native provides cross-platform mobile development (iOS + Android) from a single codebase with a strong ecosystem for chat UIs and offline storage.

**Alternatives considered:**
- .NET MAUI + Blazor Hybrid: Full .NET stack alignment but weaker chat UI ecosystem and less mature cross-platform story. Rejected for mobile UX maturity.
- Flutter: Strong performance but smaller ecosystem for insurance/financial services libraries. Rejected for ecosystem maturity.
- Native (Swift + Kotlin): Best performance but doubles development effort. Rejected for timeline constraints.

### 2. Backend Architecture: A-Frame Architecture (Wolverine + Marten + .NET Aspire)

Use the A-Frame Architecture pattern: two entry points (HTTP endpoints via Wolverine HTTP, async message handlers via Wolverine) sharing a common persistence layer (Marten on PostgreSQL). .NET Aspire orchestrates infrastructure (PostgreSQL, Redis) and provides service discovery, health checks, and OpenTelemetry observability.

The A-Frame shape:
- **Left leg — HTTP**: ASP.NET Minimal API endpoints enriched with Wolverine (`[WolverinePost]`, `[WolverineGet]`) for automatic JSON handling, ProblemDetails validation, and aggregate loading
- **Right leg — Messaging**: Wolverine command/event handlers for async domain event processing, sagas, and background work
- **Crossbar — Persistence**: Marten provides both document storage and event store on PostgreSQL, with transactional outbox ensuring reliable event delivery between the two legs

For the prototype, all domain logic lives in a single ChatApi service organized as vertical slices — each feature is a command record + endpoint class + handler. Wolverine's `EventForwardingToWolverine()` bridges Marten events to async handlers within the same process. When services split later, the same handlers work over durable messaging (RabbitMQ/Azure Service Bus) with zero code changes.

**Alternatives considered:**
- MediatR + EF Core: The traditional .NET CQRS stack. Wolverine replaces MediatR with built-in mediator + durable messaging + saga support + HTTP integration. Marten replaces EF Core with native event sourcing. Rejected — Wolverine + Marten provides the same patterns with significantly less ceremony and built-in event sourcing.
- Microservices from Day 1: Aspire makes this viable, but the prototype benefits from a single service with vertical slices. Wolverine's transport abstraction means the same handlers promote to distributed services later. Rejected for prototype speed.
- Node.js/TypeScript monolith: Original design choice. Rejected — .NET provides stronger DDD support, Wolverine provides the mediator + messaging + HTTP layer, and Copilot SDK has first-class .NET support via Microsoft.Extensions.AI integration.

### 3. Backend Language/Framework: .NET with C# (Wolverine HTTP + ASP.NET Minimal API)

.NET provides excellent DDD support (strong typing, value objects, aggregates), first-class Aspire integration, and native compatibility with the Copilot SDK's .NET package (GitHub.Copilot.SDK) which uses Microsoft.Extensions.AI for tool definitions.

Wolverine HTTP extends ASP.NET Minimal API with `[WolverinePost]`/`[WolverineGet]` attributes that provide automatic request deserialization, ProblemDetails validation (railway programming), aggregate loading via `[Aggregate]`, and transactional outbox enrollment — all with generated code for maximum performance.

**Alternatives considered:**
- Plain ASP.NET Minimal API + MediatR: Works but requires manual wiring of mediator, validation pipeline, and transaction management. Wolverine HTTP collapses all of this into convention-based handlers. Rejected for ceremony.
- Node.js with TypeScript: Original design choice. Good LLM ecosystem but weaker DDD support. Rejected — the .NET AI ecosystem has matured significantly, and Wolverine + Aspire tips the balance.
- Python (FastAPI): Better ML/NLP ecosystem but weaker type safety for domain modeling. Rejected for domain model enforcement priority.

### 4. LLM Integration: GitHub Copilot SDK with Inline Tool Calling

Use the GitHub Copilot SDK as the sole AI/LLM layer. The SDK provides:
- Multi-model access (GPT-4.1, Claude Sonnet 4.5, etc.) with no deployment management
- Built-in session persistence and multi-turn conversation context
- Automatic tool planning and invocation — Copilot decides when to call domain tools
- Streaming responses via event handlers
- System message customization for insurance advisor persona and guardrails

Domain logic is exposed as tools via `AIFunctionFactory.Create` (Microsoft.Extensions.AI). Tools call domain services directly in-process. Copilot's planning engine replaces manual intent classification and prompt chain orchestration.

**Alternatives considered:**
- Azure OpenAI with RAG: Original design choice. Requires Azure resource provisioning, API key management, model deployment, and custom orchestration code. Rejected — Copilot SDK absorbs orchestration, session management, and intent routing with zero infrastructure.
- Semantic Kernel Agent Framework: Production-grade multi-agent orchestration. Overkill for prototype. Rejected for simplicity — but serves as the production upgrade path since tools built with AIFunctionFactory work with both SDKs.
- Direct OpenAI API: Manual orchestration burden. Rejected for same reasons as Azure OpenAI.

**Exit strategy:** Tools defined via `AIFunctionFactory.Create` (Microsoft.Extensions.AI) are portable. If Copilot SDK graduates from Technical Preview, continue using it. If not, rewire the same tools to Semantic Kernel with minimal change.

### 5. Document Parsing: Copilot SDK Vision (File Attachments)

Use the Copilot SDK's file attachment capability to send policy PDFs/images directly to vision-capable models (GPT-4.1) for combined OCR + structured extraction in a single step. A dedicated extraction session with a specialized system prompt handles parsing.

This eliminates the two-stage pipeline (OCR service → LLM extraction) and removes the last Azure service dependency.

**Alternatives considered:**
- Azure Document Intelligence + LLM extraction: Original design choice. Dedicated OCR with high accuracy on complex layouts. Rejected for prototype — adds Azure dependency, two-stage pipeline complexity, and separate billing. Serves as production upgrade path if vision-based extraction proves insufficient on adversarial PDFs.
- Tesseract OSS OCR: Free but significantly lower accuracy. Rejected for accuracy.

**Known limitations for prototype:**
- Large documents (50+ pages) may need page-level chunking to fit context windows
- Scanned/low-quality documents will have lower accuracy than dedicated OCR
- "Forensically adversarial" PDFs (font encoding tricks, invisible text layers) are a production concern, not a prototype concern

### 6. Data Storage: Marten on PostgreSQL (Document Store + Event Store) + pgvector

Marten provides dual-purpose storage on PostgreSQL: **event store** for aggregate event streams (all domain events persisted and replayed to rebuild aggregate state) and **document store** for read models and projections. The pgvector extension handles PolicyKnowledge embeddings for the `lookup_policy` tool.

Marten configuration:
```csharp
builder.Services.AddMarten(opts =>
{
    opts.Connection(connectionString);
    opts.DatabaseSchemaName = "insurance";
    opts.Projections.Snapshot<PolicyKnowledge>(SnapshotLifecycle.Async);
    opts.Projections.Snapshot<Conversation>(SnapshotLifecycle.Async);
})
.IntegrateWithWolverine()
.EventForwardingToWolverine();
```

Aspire manages the PostgreSQL instance: `builder.AddPostgres("postgres").WithPgVector().AddDatabase("insurancedb")`.

**Alternatives considered:**
- EF Core + PostgreSQL: Requires manual event sourcing implementation. Marten provides built-in event store with stream management, projections, and snapshotting. Rejected — Marten + Wolverine integration is the foundation of the A-Frame pattern.
- MongoDB: Flexible schema but no built-in event sourcing. Rejected for event sourcing needs.
- Separate vector database (Pinecone/Weaviate): Better vector performance but adds operational dependency. Rejected for simplicity — pgvector is sufficient at prototype scale.

### 7. Offline Strategy: SQLite Local Cache + Queue-Based Sync

Cache PolicyKnowledge and conversation history in SQLite on the device. Queue messages and risk events for sync when connectivity returns.

**Alternatives considered:**
- No offline support: Simpler but users reporting incidents may have poor connectivity. Rejected per domain requirement.
- Full offline LLM (on-device model): Best offline experience but model size and quality constraints make this infeasible. Rejected for feasibility.

### 8. Domain Events: Wolverine Messaging with Marten Transactional Outbox

Wolverine handles all command dispatch and event processing. Domain events appended to Marten event streams are automatically forwarded to Wolverine handlers via `EventForwardingToWolverine()`. The transactional outbox ensures events are published atomically with the database transaction — no dual-write problem.

Event flow: Aggregate handler returns events → Marten appends to stream → Marten transaction commits → Wolverine outbox delivers to handlers.

For cross-context concerns (e.g., consent revocation cascade), Wolverine sagas orchestrate multi-step processes with durable state and automatic retry. When services split later, the same handlers work over Wolverine's transport layer (RabbitMQ, Azure Service Bus) with only configuration changes — no handler code changes.

**Alternatives considered:**
- MediatR: In-process only, no durable messaging, no outbox, no saga support. Wolverine provides all of this plus the same in-process mediator semantics. Rejected — Wolverine is a strict superset.
- Message broker from Day 1 (RabbitMQ/Kafka): Wolverine abstracts the transport. Start in-process, promote to broker later. Rejected for premature infrastructure.
- Direct service calls: Simpler but violates bounded context autonomy. Rejected for coupling concerns.

### 9. Chat Streaming: SignalR

Use SignalR to stream Copilot SDK responses to the mobile client in real time. The ChatApi subscribes to Copilot session events (`AssistantMessageDeltaEvent`) and forwards deltas to the client via a SignalR hub.

**Alternatives considered:**
- Server-Sent Events (SSE): Simpler but unidirectional. Rejected because the chat pattern requires bidirectional communication.
- WebSocket (raw): Lower-level with more boilerplate. Rejected — SignalR provides WebSocket transport with automatic fallback and .NET-native integration.

### 10. Mobile Framework: Expo with Expo Router (replaces plain React Native)

Use **Expo** (SDK 52+) with **Expo Router** (file-system routing) instead of bare React Native. This enables a web target for development testing in VS Code's integrated browser (`localhost:8081`) alongside iOS/Android via Expo Go — no Xcode or Android Studio required for the prototype.

Expo Router provides file-based navigation with real URLs, matching the app structure to the route tree. The VS Code Simple Browser panel opens directly to `localhost:8081` for fast iteration without leaving the editor.

**Known platform gap**: `expo-sqlite` does not work on web. Since offline mode is deferred for this phase, this is acceptable. If offline is added later, use `AsyncStorage` or `IndexedDB` on web and `expo-sqlite` on native.

**Alternatives considered:**
- Bare React Native (original Decision 1 choice): No web target, requires native toolchain for any device testing. Rejected for prototype — Expo provides identical runtime behaviour with significantly faster local dev loop.
- React Navigation (imperative, no file routing): Works but no URL-based navigation on web. Rejected — Expo Router gives free deep-linking and browser-testable routes.

### 11. App Navigation: Chat-Default with Inline Policy Nudge

The app opens directly to the **Chat tab**. New users who have not yet uploaded a policy are not blocked — the chat engine itself detects the absence of policies and renders an inline call-to-action that navigates to the Policies tab. This keeps the crisis-entry path frictionless (user can start describing an incident immediately) while still surfacing the upload requirement.

Tab structure (Expo Router `(tabs)/`):
- `index` → **Chat** (default)
- `policies` → Policy list + upload entry
- `settings` → Consent status and revocation

**Alternatives considered:**
- Policies-default: Logical for first-time setup but adds a navigation step for every returning user and breaks the crisis entry pattern. Rejected.
- Separate onboarding gate: A dedicated onboarding screen before tabs. Adds friction for every new session. Rejected — inline nudge in chat achieves the same result with less ceremony.

### 12. Frontend State: React Context + useReducer Only

No third-party state management or data-fetching libraries. Global state (current user ID, consent status, active SignalR connection) lives in a single `AppContext` with `useReducer`. Server data is fetched inline with `fetch` at component level with local `useState` for loading/error states. This is sufficient for a prototype with four screens and one API.

**Alternatives considered:**
- Zustand + TanStack Query: Appropriate for production — typed selectors, background refetch, cache invalidation. Rejected for prototype — adds dependencies and indirection for no complexity reduction at this scale.
- Redux Toolkit: Heavy. Rejected for prototype scope.

### 13. Service Discovery: Aspire Injects ChatApi URL via EXPO_PUBLIC_CHATAPI_URL

The Aspire AppHost bridges .NET service discovery to Expo's environment variable system using `.WithEnvironment("EXPO_PUBLIC_CHATAPI_URL", chatApi.GetEndpoint("http"))`. Aspire resolves the dynamic port assigned to ChatApi at startup and injects it as a process environment variable before spawning the npm process. Expo's Metro bundler reads all `EXPO_PUBLIC_*` variables from the process environment at bundle time and embeds them in the client bundle.

```csharp
// AppHost/Program.cs
builder.AddJavaScriptApp("mobileapp", "../MobileApp")
    .WithNpm()
    .WithReference(chatApi)
    .WithEnvironment("EXPO_PUBLIC_CHATAPI_URL", chatApi.GetEndpoint("http"))
    .WaitFor(chatApi)
    .WithRunScript("start");
```

```typescript
// MobileApp/constants/api.ts
export const API_BASE_URL = process.env.EXPO_PUBLIC_CHATAPI_URL ?? 'http://localhost:5000';
export const HUB_URL = `${API_BASE_URL}/hubs/chat`;
```

No hardcoded ports anywhere in the mobile app. The ChatApi must configure CORS to allow the Expo web origin (`http://localhost:8081`) with `AllowCredentials()` for SignalR WebSocket handshake.

**Alternatives considered:**
- Hardcoded `localhost` port in a config file: Breaks when Aspire assigns a different port. Rejected.
- Reading `services__chatapi__http__0` directly: Aspire's standard .NET service discovery format. Not compatible with Expo's `EXPO_PUBLIC_*` convention. Rejected.
- `.env.local` file with manual port entry: Requires developer to look up and copy the port after each Aspire restart. Rejected for developer experience.

## Risks / Trade-offs

- **[Copilot SDK is Technical Preview]** → Accept for prototype. Mitigate by building all tools on Microsoft.Extensions.AI (AIFunctionFactory) which is stable and works with both Copilot SDK and Semantic Kernel. If Copilot SDK has breaking changes or doesn't reach GA, swap to Semantic Kernel with minimal tool code changes.
- **[Copilot CLI as Runtime Dependency]** → The SDK communicates via Copilot CLI in server mode. Since the prototype runs via .NET Aspire (not containerized), this is straightforward. Mitigate by verifying CLI availability on startup.
- **[Vision-Based Extraction Accuracy]** → LLM vision models handle most policy PDFs well but may struggle with scanned/handwritten documents or complex table layouts. Mitigate with confidence scoring and user-facing warnings. Accept that production may need Azure Document Intelligence for edge cases.
- **[LLM Hallucination in Guidance]** → Mitigate with tool-grounded responses (Copilot must call `lookup_policy` before answering policy questions, enforced via system prompt), confidence scoring, mandatory disclaimers, and policy section references.
- **[Offline Guidance May Be Stale]** → Offline mode deferred for this phase. If minimal offline support is added later, mitigate by timestamping cache and warning users.
- **[Data Deletion Cascade Complexity]** → Wolverine saga orchestrates the multi-step deletion cascade with durable state and automatic retry. Each step emits a confirming event before proceeding. Audit logs are anonymized, not deleted.
- **[Confusion Detection False Positives]** → Mitigate by using conservative thresholds. False positive (unnecessary simplification) is less harmful than false negative (ignoring confused user).
- **[Data Flows Through GitHub Infrastructure]** → Copilot SDK routes LLM calls through GitHub's servers. For prototype this is acceptable. For production with strict data residency requirements (GDPR/CCPA), evaluate whether Copilot SDK's data handling meets compliance needs, or switch to Azure OpenAI with tenant-scoped data.
- **[Session Concurrency]** → Prototype supports a single Copilot session at a time. Multi-session support deferred to future iteration.
- **[Marten Schema Evolution]** → Marten handles schema changes via PostgreSQL migrations. Event upcasting handles evolving event schemas. Mitigate by defining event versioning conventions early.
- **[Event Store Growth]** → Marten event streams grow indefinitely. Mitigate with async snapshotting for frequently-read aggregates (PolicyKnowledge, Conversation). Not a significant concern given prototype simplicity.

## Migration Plan

This is a greenfield project — no migration from existing systems is required.

**Deployment approach (prototype):**
1. Local development with Aspire AppHost — `dotnet run` starts PostgreSQL, Redis, and the ChatApi service automatically
2. Marten auto-creates database schema on startup (development mode); Aspire dashboard provides observability from day one
3. Deploy to Azure Container Apps (via `azd up`) or run locally for demo
4. Seed with test policy documents for QA validation
5. Enable feature flags for gradual rollout of risk-event guidance (start with policy Q&A only)

**Production upgrade path:**
- Swap Copilot SDK → Semantic Kernel (tools stay the same via AIFunctionFactory)
- Add Azure Document Intelligence for production-grade OCR if vision extraction proves insufficient
- Split ChatApi into separate Aspire-hosted services per bounded context — Wolverine handlers promote to distributed messaging with transport configuration only
- Extract tools into MCP servers for protocol-standard reusability
- Switch Wolverine transport from in-process to RabbitMQ or Azure Service Bus (handler code unchanged)
- Marten async daemon enabled from Day 1 for all projections

**Rollback strategy:**
- Backend: Container image rollback via Aspire deployment
- Mobile: Staged rollout with ability to halt distribution
- Data: Event log allows replaying state if needed

### 14. CORS: Named Policy with Explicit Origins and Credentials (Dev Only)

The ChatApi uses a named CORS policy `"MobileApp"` with explicit localhost origins (Expo web ports) and `AllowCredentials()`. This is required for SignalR's WebSocket handshake — browsers reject `AllowAnyOrigin()` combined with credentials, so a wildcard origin policy silently breaks the SignalR connection.

Allowed origins are read from `appsettings.Development.json` under `Cors:AllowedOrigins` — not hardcoded in `Program.cs`. `UseHttpsRedirection` is disabled in development to avoid redirect interference with WebSocket upgrade before CORS headers are applied.

```json
// appsettings.Development.json
{
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:8081",
      "http://localhost:8082",
      "http://localhost:19006"
    ]
  }
}
```

Middleware order: `UseCors` must be called before `MapHub` and `MapWolverineEndpoints` for CORS headers to be set correctly on all requests including the SignalR negotiate preflight.

**Alternatives considered:**
- `AllowAnyOrigin()`: Browser spec forbids combining with `AllowCredentials()`. Rejected — silently breaks SignalR on web.
- Hardcoded origins in `Program.cs`: Inflexible across environments. Rejected in favour of configuration.
- Keeping `UseHttpsRedirection` in dev: Redirects can occur before CORS middleware processes the WebSocket upgrade, causing connection failures. Disabled in dev.

## Resolved Questions

- **Confidence threshold**: Use default 0.8. May need tuning with real policy documents.
- **Multi-policy users**: Supported from Day 1 — a user can have many policies.
- **Data retention period**: Default to 1 day. Revisit when regulatory requirements are clarified.
- **Offline mode**: Keep simple or not supported in this phase. Defer full offline capability.
- **Push notification service**: Deferred to next phase.
- **Copilot CLI environment**: Not applicable — using .NET Aspire directly (not containerized).
- **Copilot SDK session concurrency**: Single session at a time for the prototype.
- **Marten projections lifecycle**: Always use async projections.
- **Event archival/retention**: Use snapshotting; not a concern given the simple process for now.
