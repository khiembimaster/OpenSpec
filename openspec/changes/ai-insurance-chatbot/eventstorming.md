## Session Participants

| Expert | Role | Domain | Key Contribution |
|---|---|---|---|
| Maria Santos | Insurance Claims Advisor | Claims lifecycle, policy interpretation, coverage disputes | Championed the CoverageAssessment and ActionGuidance split; identified concurrent causation, proof-of-loss deadlines, and ensuing-loss doctrine risks |
| James Chen | UX/Conversational Designer | Mobile chat interfaces, conversational AI, UX under stress | Championed the Conversation aggregate; drove confusion detection, crisis UX patterns, and step-by-step pacing invariants |
| Dr. Aisha Patel | NLP/Document Intelligence Engineer | PDF parsing, OCR, LLM prompt engineering, RAG | Championed PolicyDocument and PolicyExtraction; surfaced negation parsing, hallucination grounding, and table extraction failures |
| Robert Kimura | Compliance & Regulatory Specialist | Insurance regulations, data privacy (GDPR/CCPA), AI liability | Championed ConsentRecord; forced CoverageAssessment to stay separate for regulatory auditability; defined disclaimer and audit invariants |
| Priya Nair | Mobile Platform Architect | Mobile architecture, offline capabilities, API design, streaming | Championed ChatSession; identified offline-cache consent gaps, chunked upload resilience, and streaming reconnection requirements |

## Session Transcript Summary

### Phase 1: Chaotic Exploration

**Maria Santos** produced 75+ events spanning the full claims lifecycle: policy upload and parsing (PolicyDocumentUploaded through NonStandardPolicyFormatDetected), coverage interpretation (CoverageInquiryReceived through RetroactiveDateConflictDetected), risk event response (RiskEventReported through ContractorFraudWarningIssued), claims process guidance (ClaimFilingGuidanceProvided through ReservationOfRightsLetterExplained), and boundaries (UserAskedLegalQuestionBeyondScope, RegulatedAdviceBoundaryReached). Surprise #1: the "ensuing loss" doctrine — when an excluded peril causes a covered peril, the resulting damage IS covered in many jurisdictions. Getting this wrong in either direction is the kind of misinterpretation that creates litigation. Surprise #2: proof-of-loss deadlines are ruthlessly enforced and almost nobody knows about them — policyholders have a sworn obligation to submit within 60 days, and carriers routinely deny otherwise valid claims for missing this.

**James Chen** produced 120+ events covering the full conversational UX lifecycle: onboarding (WelcomeMessageDisplayed, OnboardingFlowCompleted/Skipped/Abandoned), message exchange (UserMessageSent, VoiceInputTranscribed, BotResponseRendered, SuggestedActionPresented), upload UX (PolicyUploadPrompted, DocumentPreviewDisplayed, ImageQualityWarningShown, MultiPageUploadFlowStarted), confusion repair (ClarificationRequested, DisambiguationPromptShown, RepetitiveLoopDetected, LoopBreakerIntervened), risk event UX (PanicInputDetected, CalmingResponseDelivered, StepByStepGuidanceStarted, GuidanceStepCompleted/Skipped/Repeated, GuidanceFlowPaused/Resumed), escalation (FrustrationDetected, HandoffToHumanAgentRequested, CallbackScheduled), and feedback (UserRatedResponse, MisleadingAnswerFlagged). Surprise #1: users in crisis process 40-60% fewer words per screen — guidance must use 8-word sentences, one action per screen, binary choices. Surprise #2: one confidently wrong answer about coverage during a crisis drops trust to near-zero for the entire session; perceived honesty matters more than accuracy.

**Dr. Aisha Patel** produced 80+ events across the document intelligence pipeline: upload validation (DocumentFormatDetected, PasswordProtectedDocumentDetected, DuplicateDocumentDetected), OCR (OCRProcessingStarted, LowConfidenceRegionFlagged, HandwrittenAnnotationDetected, MixedLayoutDetected, TableStructureExtracted, MultiLanguageContentDetected, TruncatedDocumentDetected, RedactedSectionDetected), NLP extraction (PolicyTypeClassified, CoverageBlockExtracted, ExclusionClauseExtracted, RiderOrEndorsementDetected, CrossReferenceResolved/Failed, AmbiguousClauseDetected, ConflictingTermsDetected, NegationPatternDetected/Misinterpreted, ConditionalClauseParsed), LLM (PolicySummaryGenerated, LLMHallucinationDetected, GroundingCheckPassed/Failed, ChunkBoundaryMisalignment, FallbackModelInvoked), and quality (ManualReviewRequested, ExtractionCorrected, ExtractionDriftDetected). Surprise #1: negation is the #1 silent killer in insurance NLP — "flood damage is NOT covered UNLESS rider 7B is attached" has three layers of conditional negation that most pipelines butcher. Surprise #2: policy PDFs are forensically adversarial — visible text and underlying text layer frequently disagree, and some PDFs embed invisible Unicode or custom font encodings.

**Robert Kimura** produced 85+ events across compliance domains: consent lifecycle (UserConsentObtained/Declined/Revoked, DataProcessingAgreementVersionUpdated, MinorUserDetected, JurisdictionDetermined, CrossBorderDataTransferFlagged), disclaimers (AIDisclaimerPresented/Acknowledged, GuidanceDisclaimerAttached, UnauthorizedPracticeOfLawRiskDetected, UnauthorizedInsuranceAdvisoryRiskDetected), audit (AIGuidanceAuditRecordCreated, PolicyInterpretationLogged, ModelVersionRecorded, AuditLogTamperDetected), data retention/deletion (PolicyDocumentRetentionPeriodSet/Expired, UserDataDeletionRequested/Completed, DeletionRequestDenied, OrphanedDataDiscovered, BackupDataDeletionCompleted, ExtractedPolicyKnowledgeAnonymized), regulatory (RegulatoryChangeDetected, StateInsuranceRegulationConflictDetected, AIDiscriminationRiskDetected, InsuranceDepartmentInquiryReceived), breach (DataBreachDetected, PIIExposureInAIResponseDetected, PolicyDocumentLeakageDetected), and user rights (AutomatedDecisionMakingDisclosed, UserRequestedHumanReview, AlgorithmicTransparencyReportGenerated, DoNotSellRequestProcessed). Surprise #1: most states haven't decided whether an AI chatbot interpreting policy language constitutes "adjusting" or "advising" — both require a license, and a regulatory decision could shut the product down overnight. Surprise #2: GDPR Article 22 means if the chatbot's guidance materially affects a user's decision, the user can demand a human-intelligible explanation of how the AI reached that conclusion.

**Priya Nair** produced 95+ events across the mobile platform: app lifecycle (AppLaunched, SessionRestored/Failed, AppCrashedAndRecovered), auth (UserAuthenticated, AuthTokenRefreshed/Failed, BiometricAuthFailed), connectivity (ConnectivityStateChanged, OfflineModeActivated, OnlineModeRestored), upload pipeline (DocumentChunkedForUpload, UploadChunkSent/Failed, UploadResumed, DocumentUploadQueuedOffline, ImageCapturedFromCamera, ImageCroppedAndEnhanced), chat transport (ChatResponseStreamingStarted/ChunkReceived/Completed/Interrupted, PartialResponseCached, ChatMessageQueuedOffline), sync (ConversationHistorySyncConflictDetected/Resolved, PolicyCacheInvalidated/Refreshed/Evicted), and platform (WebSocketConnectionEstablished/Dropped/Reconnected, HTTPPollingFallbackActivated, CertificatePinningFailed, JailbreakDetected, AppVersionDeprecated). Surprise #1: offline-first is not optional for insurance — risk events happen when connectivity is worst (storms, accidents, floods). Surprise #2: streaming chat over unreliable connections is far harder than it looks — interrupted SSE/WebSocket streams leave the UI in inconsistent states requiring partial-response caching, graceful reconnect, and polling fallback.

### Phase 2: Timeline Ordering

**Duplicates resolved:**
- Maria's PolicyDocumentParsed / Aisha's PolicyParsingCompleted → consolidated as **PolicyParsingCompleted**
- Maria's EmotionalDistressDetected / James's PanicInputDetected + FrustrationDetected → consolidated as **EmotionalDistressDetected** with severity levels (panic, frustration, distress)
- Maria's DisclaimerPresented / Robert's AIDisclaimerPresented / James's BotDisclaimerDisplayed → consolidated as **DisclaimerPresented** (session-level) + **DisclaimerAttached** (per-response)
- Maria's ConsentToStorePolicyObtained / Robert's UserConsentObtained / James's ConsentGranted → consolidated as **UserConsentGranted**
- Maria's HumanReferralTriggered / James's HandoffToHumanAgentRequested → kept both — **HumanReferralTriggered** (system-initiated) vs **HandoffToHumanAgentRequested** (user-initiated)
- Maria's DeductibleScheduleExtracted / Aisha's DeductibleScheduleExtracted → exact duplicate removed
- Maria's DuplicatePolicyUploaded / Aisha's DuplicateDocumentDetected → consolidated as **DuplicateDocumentDetected**
- James's PolicySummaryDisplayed / transcript's PolicySummaryViewed → consolidated as **PolicySummaryViewed** (audit significance per Robert)

**Missing events identified:**
- Maria flagged: LossDateEstablished (critical for coverage determination), CauseOfLossClassified (maps to policy peril categories), PolicySelected (multi-policy users)
- James flagged: IntentClassified (routing between Q&A, risk event, out-of-scope), ConversationContextAssembled (RAG context window), ConversationResumed (returning vs. new), ConversationEnded (explicit close)
- Aisha flagged: GroundingCheckCompleted (must gate PolicySummaryGenerated), PolicyTypeClassified (drives extraction templates), ManualReviewRequested (low-confidence escalation)
- Robert flagged: ConsentVersionRecorded (which DPA version was accepted), AutomatedDecisionDisclosed (GDPR Art. 22), JurisdictionDetermined (drives compliance rules), PIIDetectedInDocument
- Priya flagged: AppPermissionRequested/Granted (camera/file access), NetworkQualityDegraded (graded, not binary), DeviceCachePurgeRequired (consent revocation on-device)

**Naming standardization:**
- All events use past-tense verb form
- PolicyDataCachedLocally → PolicyCacheUpdated
- OfflineCacheUpdated removed (redundant with PolicyCacheUpdated)

### Phase 3: Commands & Actors

**Maria Santos** mapped claims/coverage commands across 6 phases with 17 hotspots:
- 🟦 AnalyzeCoverage → 🟧 CoverageAnalysisCompleted; 🟦 MatchCoverage → 🟧 CoverageMatchFound | CoverageMatchNotFound
- 🟦 ApplyExclusions → 🟧 ExclusionApplied; 🟦 CheckExclusionExceptions → 🟧 ExclusionExceptionIdentified
- 🟦 GenerateEmergencyGuidance → 🟧 EmergencyGuidanceGenerated (must fire BEFORE coverage analysis returns)
- 🟪 WHEN RiskEventCategorized THEN GenerateEmergencyGuidance (immediate, no coverage wait)
- 🟪 WHEN CoverageAnalysisCompleted THEN GenerateGuidanceSteps (coverage-aware steps)
- 🟪 WHEN AccuracyConfidenceLevelReturned AND confidence < threshold THEN FlagMisleadingGuidanceRisk
- 🟥 Top hotspots: MisleadingGuidanceRiskFlagged suppressed (E&O liability), ConcurrentCausation resolution (must never resolve, only flag), TemporaryRepairAuthorized overreach (cannot "authorize"), BadFaithIndicators stated as fact (legal conclusion), BodilyInjury without escalation, StatutoryDeadline with wrong inputs

**James Chen** mapped conversation commands with intent routing:
- 🟨 Policyholder → 🟦 SendMessage → 🟧 UserMessageReceived → 🟪 THEN ClassifyIntent → 🟧 IntentClassified
- 🟪 WHEN IntentClassified THEN AssembleConversationContext → 🟦 GenerateResponse → 🟧 BotResponseDelivered
- 🟪 WHEN UserConfusionDetected THEN RequestClarification; WHEN RepetitiveLoopDetected THEN IntervenWithLoopBreaker
- 🟪 WHEN PanicInputDetected AND risk = personal-safety THEN TriggerEmergencyEscalation
- 🟥 Top hotspots: EmergencyEscalation false negatives (safety-critical), IntentClassified misrouting panic as routine, confusion false positives on non-native speakers, abandonment timeout during live incidents

**Dr. Aisha Patel** mapped the full document intelligence pipeline with 23 policies:
- 🟪 WHEN PolicyDocumentUploaded THEN ValidateDocumentFormat → 🟪 THEN CheckForDuplicate → 🟪 THEN StartOCRProcessing
- 🟪 WHEN OCRCompleted THEN ScoreOCRConfidence → 🟪 THEN StartPolicyParsing → 🟪 THEN ClassifyPolicyType → 🟪 THEN ExtractPolicyBlocks
- 🟪 WHEN LLM response received THEN CheckGrounding (must gate PolicySummaryGenerated)
- 🟪 WHEN LowConfidenceExtractionFlagged OR AmbiguousClauseDetected OR LLMHallucinationDetected THEN RequestManualReview
- 🟥 Top hotspots: negation/conditional parsing failure (#1 domain risk), table extraction silent failure, policy type mis-classification cascade, rider precedence over base policy, manual review queue without severity tiers

**Robert Kimura** mapped compliance gates and cascades:
- 🟪 WHEN AppSessionStarted THEN DetermineJurisdiction → 🟪 THEN RecordConsentVersion → 🟨 Policyholder → GrantConsent/DeclineConsent
- 🟪 WHEN GuidanceStepGenerated THEN CheckRegulatoryCompliance (pre-delivery gate) → 🟪 THEN RecordModelVersion → 🟪 THEN AttachDisclaimer
- 🟪 WHEN GuidanceStepPresented THEN CreateAuditRecord (input, output, model version, disclaimer version, compliance result)
- 🟪 WHEN UserConsentRevoked THEN DeletePolicyData → ScrubConversationHistory → DeleteCachedData → AnonymizeRemainingRecords
- 🟥 Top hotspots: UnauthorizedPracticeRiskFlagged (highest-risk event — "you should file" vs "your policy includes"), jurisdiction misdetection cascading wrongness, audit logging failure blocking responses, consent revocation + offline cache gap

**Priya Nair** mapped platform commands with connectivity awareness:
- 🟪 WHEN AppLaunched THEN CheckDeviceIntegrity → 🟪 THEN RestoreSession → 🟪 THEN EstablishWebSocket → 🟪 THEN FlushOfflineQueue
- 🟪 WHEN ChunkFailed AND retries < 3 THEN SendChunk (retry); WHEN retries ≥ 3 THEN FailUpload
- 🟪 WHEN StreamingInterrupted THEN CachePartialResponse; WHEN OnlineModeRestored THEN ResumeStream
- 🟪 WHEN ConnectivityStateChanged(offline) THEN ActivateOfflineMode; WHEN ConnectivityStateChanged(online) AND stable 3s THEN RestoreOnlineMode
- 🟥 Top hotspots: flapping connectivity (needs hysteresis debounce), token refresh race with in-flight requests, chunk resume integrity after app kill, eviction during active conversation, stale answer liability offline

### Phase 4: Aggregate Debate

**PolicyKnowledge split into PolicyExtraction + PolicyKnowledge** — Maria proposed that 10 commands on one aggregate conflated the extraction process with the extracted knowledge.
- Aisha strongly agreed: extraction pipeline is stateful, ephemeral, failure-prone; persisted knowledge is a stable read model. "These have different consistency boundaries."
- Robert agreed on compliance grounds: GDPR Article 22 requires separating process evidence from derived data for data lineage.
- Priya dissented: "PolicyExtraction has no independent user-visible lifecycle — use a saga, not an aggregate." Overruled by domain experts.
- Facilitator resolution: **Split**. PolicyExtraction holds pipeline state, confidence scoring, ambiguity flags. PolicyKnowledge holds persisted structured coverage data.

**GuidanceResponse split into CoverageAssessment + ActionGuidance** — Maria argued these are two fundamentally different things with different lifecycles: coverage determination (analytical, high-stakes, auditable) vs. action guidance (procedural, time-sensitive, immediate).
- James strongly agreed: "Emergency action guidance is a sub-second UX requirement. Coverage analysis is a multi-second analytical process. Coupling them means the user stares at a loading spinner during an emergency."
- Robert strongly agreed from compliance: "CoverageAssessment is a determination bordering on insurance adjusting. ActionGuidance is operational advice. Different liability surfaces, different disclaimer profiles, different retention requirements."
- Facilitator resolution: **Split**. CoverageAssessment produces coverage determinations. ActionGuidance produces emergency and procedural steps.

**CoverageAssessment merge into RiskEvent** — Maria proposed that coverage determination is intrinsic to the incident in claims workflows.
- Aisha strongly disagreed: "Coverage analysis is an inference operation with LLM calls that can fail, timeout, or produce low-confidence results. These failure modes belong to the analysis process, not to the risk event. A RiskEvent might be analyzed against multiple policies."
- Robert strongly disagreed: "If the RiskEvent is wrong, that's the user's input. If the CoverageAssessment is wrong, that's our liability. Merging them makes it impossible to delineate where user input ends and AI judgment begins."
- Facilitator resolution: **Keep separate**. CoverageAssessment is its own aggregate. Maria's domain concern is valid at the read-model level (users see coverage status as part of their incident), but the write model keeps them separate for regulatory auditability and LLM failure isolation.

**Conversation split into ConversationFlow + MessageLog** — James proposed splitting runtime flow state from the audit trail.
- Aisha disagreed: "NLP debugging requires messages and flow state together. If MessageLog is a separate aggregate, I need cross-aggregate joins to diagnose prompt/response quality."
- Robert disagreed: "No independent compliance lifecycle. Conversation is one entity — flow state and messages together. Splitting creates audit reconstruction burden."
- James conceded but insisted on ResponseMetadata value object on each bot message (prompt version, PolicyKnowledge IDs, context window).
- Facilitator resolution: **Keep unified**. Conversation stays one aggregate with ResponseMetadata value object per message for traceability.

**ConsentRecord as first-class aggregate** — Robert insisted.
- Priya questioned: "Is consent really an aggregate or an attribute?"
- Robert: "Consent has its own lifecycle — granted, revoked, re-granted. It triggers deletion cascades across multiple contexts. It's jurisdictionally variant. It cannot be a boolean on User."
- Maria added: "Any reported RiskEvent creates an implicit legal hold on associated data. The deletion cascade must respect insurance data retention requirements."
- Facilitator resolution: **Keep as aggregate**. ConsentRecord owns consent state, jurisdiction tracking, and orchestrates deletion cascades with legal-hold awareness.

### Phase 5: Context Mapping

**Cross-context data flows identified:**

- **Policy Understanding → Risk Event Guidance**: PolicyKnowledge (with per-item confidence scores) consumed by CoverageAssessment. Maria and Aisha agreed on "confidence passthrough" — CoverageAssessment must receive and act on confidence scores. Low confidence → flag as ambiguous, never give definitive answer. Aisha warned: "PolicyKnowledge published via RAG must include source-page references for citation in guidance."

- **Risk Event Guidance → Conversation Management**: ActionGuidance steps flow into conversation turns with attached disclaimers. James insisted on streaming partial responses to avoid dead-chat latency. Robert required disclaimer presence as a delivery precondition on Conversation, not an assumption.

- **User Management → Policy Understanding**: ConsentRecord gates data retention. Consent revocation triggers deletion cascade. Maria flagged: "Any reported RiskEvent creates an implicit legal hold — deletion must check for active risk events before proceeding."

- **User Management → Conversation Management**: Consent revocation cascades to conversation history. Robert warned: "Bot messages that quote policy text verbatim are personal data. The deletion cascade must reach into message bodies, not just delete records."

- **User Management → ChatSession (device)**: Priya flagged the critical gap: consent revoked server-side while app is offline means cached data persists on-device. Added DeviceCachePurgeRequired event triggered on next sync with confirmation.

- **Policy Understanding → Conversation Management**: PolicySummaryGenerated flows to conversation for display. Priya requires a lightweight mobile projection (messages only, no RAG metadata).

**Potential misunderstandings flagged:**
- Aisha warned: "Policy Understanding publishes PolicyKnowledge, but CoverageAssessment might assume richer structure than extraction can reliably produce. We need a shared schema contract with per-item confidence scores."
- Robert warned: "Compliance events (RegulatoryComplianceChecked, UnauthorizedPracticeRiskFlagged) are gates, not reactions. They must succeed BEFORE guidance delivery, not fire after."
- Maria warned: "CoverageAssessment and ActionGuidance must version-correlate with PolicyKnowledge. If the policy is re-extracted, stale assessments and guidance must be invalidated."
- Priya warned: "Offline mode must distinguish between cached summaries (safe to serve with stale warning) and RAG-powered responses (unavailable offline). Emergency safety guidance that doesn't depend on policy terms is fine offline."

---

## Timeline

### Flow: Policy Upload & Understanding

1. 🟨 **Policyholder** triggers 🟦 **UploadPolicyDocument**
2. 🟧 **PolicyDocumentUploaded** occurred
3. 🟪 WHEN **PolicyDocumentUploaded** THEN 🟦 **ValidateDocumentFormat**
4. 🟧 **DocumentFormatValidated** occurred
5. 🟪 WHEN **DocumentFormatValidated** THEN 🟦 **CheckForDuplicate**
6. 🟪 WHEN **DocumentFormatValidated** (not duplicate) THEN 🟦 **StartOCRProcessing**
7. 🟧 **OCRProcessingStarted** occurred
8. 🟪 WHEN **OCRProcessingStarted** THEN 🟦 **DetectDocumentFeatures** (handwriting, layout, language)
9. 🟧 **OCRCompleted** occurred
10. 🟪 WHEN **OCRCompleted** THEN 🟦 **ScoreOCRConfidence**
11. 🟧 **OCRConfidenceScored** occurred
12. 🟪 WHEN **OCRConfidenceScored** THEN 🟦 **StartPolicyParsing**
13. 🟧 **PolicyParsingStarted** occurred
14. 🟪 WHEN **PolicyParsingStarted** THEN 🟦 **ClassifyPolicyType**
15. 🟧 **PolicyTypeClassified** occurred
16. 🟪 WHEN **PolicyTypeClassified** THEN 🟦 **ExtractPolicyBlocks** (coverage, exclusions, definitions, procedures)
17. 🟧 **CoverageBlockExtracted**, **ExclusionClauseExtracted**, **RiderOrEndorsementDetected** occurred
18. 🟪 WHEN extraction complete THEN 🟦 **ResolveCrossReferences**
19. 🟪 WHEN extraction complete THEN 🟦 **DetectAmbiguities** (ambiguous clauses, conflicting terms, negation patterns)
20. 🟪 WHEN all extraction done THEN 🟦 **ScoreExtractionConfidence**
21. 🟧 **ExtractionConfidenceScored** occurred
22. 🟪 WHEN **ExtractionConfidenceScored** THEN 🟦 **RequestLLMSummarization**
23. 🟪 WHEN LLM response received THEN 🟦 **CheckGrounding**
24. 🟧 **GroundingCheckCompleted** occurred (pass → proceed; fail → 🟧 **LLMHallucinationDetected**)
25. 🟧 **PolicySummaryGenerated** occurred (only if grounding passes)
26. 🟪 WHEN **PolicySummaryGenerated** THEN 🟦 **PersistExtractedData**
27. 🟧 **ExtractedDataPersisted** occurred
28. 🟪 WHEN **ExtractedDataPersisted** THEN 🟦 **CachePolicyLocally**
29. 🟧 **PolicyCacheUpdated** occurred

### Flow: Policy Upload — Failure Paths

**OCR Failure:**
1. 🟧 **OCRFailed** occurred
2. 🟪 WHEN **OCRFailed** AND retry_count < 3 THEN 🟦 **ReprocessDocument**
3. 🟪 WHEN retry_count ≥ 3 THEN 🟦 **NotifyExtractionFailure**
4. 🟧 **UploadFailureFeedbackShown** occurred (via Conversation)
5. 🟨 **Policyholder** triggers 🟦 **RetryUpload** (with better scan)

**Low Confidence:**
1. 🟧 **LowConfidenceExtractionFlagged** occurred
2. 🟪 WHEN **LowConfidenceExtractionFlagged** THEN 🟦 **RequestManualReview**
3. 🟧 **ManualReviewRequested** occurred

**Hallucination:**
1. 🟧 **LLMHallucinationDetected** occurred
2. 🟪 WHEN **LLMHallucinationDetected** THEN 🟦 **RequestManualReview** (severity: critical)

### Flow: Risk Event — Emergency Response (Immediate)

1. 🟨 **Policyholder** triggers 🟦 **ReportRiskEvent**
2. 🟧 **RiskEventReported** occurred
3. 🟪 WHEN **RiskEventReported** THEN 🟦 **CategorizeRiskEvent**
4. 🟧 **RiskEventCategorized** occurred
5. 🟪 WHEN **RiskEventCategorized** THEN 🟦 **GenerateEmergencyGuidance** (**immediate — no coverage wait**)
6. 🟧 **EmergencyGuidanceGenerated** occurred (safety steps: call 911, secure scene, preserve evidence)
7. 🟪 WHEN **EmergencyGuidanceGenerated** THEN 🟦 **AttachDisclaimer**
8. 🟧 **DisclaimerAttached** occurred
9. 🟦 **PresentGuidanceStep** → 🟧 **GuidanceStepPresented** (one step at a time, user acknowledges)

### Flow: Risk Event — Coverage Analysis (Parallel with Emergency)

1. 🟪 WHEN **RiskEventCategorized** THEN 🟦 **EstablishLossDate**
2. 🟧 **LossDateEstablished** occurred
3. 🟪 WHEN **LossDateEstablished** THEN 🟦 **ClassifyCauseOfLoss**
4. 🟧 **CauseOfLossClassified** occurred
5. 🟪 WHEN **CauseOfLossClassified** THEN 🟦 **AnalyzeCoverage** (against PolicyKnowledge)
6. 🟧 **CoverageAnalysisCompleted** occurred
7. 🟪 WHEN **CoverageAnalysisCompleted** THEN 🟦 **ApplyExclusions**
8. 🟧 **ExclusionApplied** occurred (if applicable)
9. 🟪 WHEN **ExclusionApplied** THEN 🟦 **CheckExclusionExceptions** (ensuing loss doctrine)
10. 🟧 **ExclusionExceptionIdentified** occurred (if applicable)
11. 🟪 WHEN **CoverageAnalysisCompleted** THEN 🟦 **ScoreAccuracyConfidence**
12. 🟧 **AccuracyConfidenceLevelReturned** occurred
13. 🟪 WHEN confidence < threshold THEN 🟦 **FlagMisleadingGuidanceRisk**
14. 🟧 **MisleadingGuidanceRiskFlagged** occurred → routes to human review

### Flow: Risk Event — Coverage-Aware Guidance (After Analysis)

1. 🟪 WHEN **CoverageAnalysisCompleted** THEN 🟦 **CheckRegulatoryCompliance** (pre-delivery gate)
2. 🟪 WHEN compliance passes THEN 🟦 **GenerateGuidanceSteps** (coverage-specific: filing deadlines, documentation, carrier contact)
3. 🟧 **GuidanceStepGenerated** occurred
4. 🟪 WHEN **GuidanceStepGenerated** THEN 🟦 **RecordModelVersion**
5. 🟪 WHEN **GuidanceStepGenerated** THEN 🟦 **AttachDisclaimer** (jurisdiction-specific)
6. 🟧 **DisclaimerAttached** occurred
7. 🟦 **PresentGuidanceStep** → 🟧 **GuidanceStepPresented** (one at a time, user acknowledges)
8. 🟪 WHEN **GuidanceStepPresented** THEN 🟦 **CreateAuditRecord** (input, output, model version, disclaimer, compliance result)
9. 🟧 **AIGuidanceAuditRecordCreated** occurred
10. 🟧 **GuidanceFlowCompleted** occurred (all steps acknowledged)
11. 🟪 WHEN **GuidanceFlowCompleted** THEN 🟦 **SendFollowUpNotification**
12. 🟧 **PushNotificationSent** occurred

### Flow: Policy Q&A Conversation

1. 🟨 **Policyholder** triggers 🟦 **StartConversation** (or 🟦 **ResumeConversation**)
2. 🟧 **ConversationStarted** (or **ConversationResumed**) occurred
3. 🟪 WHEN **ConversationStarted** THEN 🟦 **DisplayWelcomeMessage**; WHEN **ConversationResumed** THEN 🟦 **AssembleConversationContext**
4. 🟨 **Policyholder** triggers 🟦 **SendMessage**
5. 🟧 **UserMessageReceived** occurred
6. 🟪 WHEN **UserMessageReceived** THEN 🟦 **ClassifyIntent**
7. 🟧 **IntentClassified** occurred (policy Q&A | risk event report | out-of-scope)
8. 🟪 WHEN **IntentClassified** THEN 🟦 **AssembleConversationContext** (RAG retrieval from PolicyKnowledge)
9. 🟦 **GenerateResponse** → 🟧 **BotResponseGenerated**
10. 🟪 WHEN **BotResponseGenerated** THEN 🟦 **AttachDisclaimer** (on guidance/coverage responses only — not routine Q&A)
11. 🟧 **BotResponseDelivered** occurred
12. 🟪 WHEN **BotResponseDelivered** THEN 🟦 **PresentSuggestedActions** (max 3)

### Flow: Confusion & Repair

1. 🟪 WHEN **UserMessageReceived** AND rephrased same question THEN 🟦 **DetectConfusion**
2. 🟧 **UserConfusionDetected** occurred
3. 🟪 WHEN **UserConfusionDetected** THEN 🟦 **RequestClarification** (simplified language, different approach)
4. 🟪 WHEN clarification count ≥ 3 within same topic THEN 🟦 **DetectRepetitiveLoop**
5. 🟧 **RepetitiveLoopDetected** occurred
6. 🟪 WHEN **RepetitiveLoopDetected** THEN 🟦 **IntervenWithLoopBreaker** (offer human handoff)

### Flow: Consent & Session Initialization

1. 🟪 WHEN **AppLaunched** THEN 🟦 **CheckDeviceIntegrity** → 🟦 **ValidateCertificatePins**
2. 🟪 THEN 🟦 **RestoreSession** → 🟦 **AuthenticateUser** (if session expired)
3. 🟪 WHEN **UserAuthenticated** THEN 🟦 **DetermineJurisdiction**
4. 🟧 **JurisdictionDetermined** occurred
5. 🟪 WHEN **JurisdictionDetermined** THEN 🟦 **RecordConsentVersion** (DPA version for this jurisdiction)
6. 🟧 **ConsentVersionRecorded** occurred
7. 🟨 **Policyholder** triggers 🟦 **GrantConsent** | 🟦 **DeclineConsent**
8. 🟧 **UserConsentGranted** | **UserConsentDeclined** occurred
9. 🟪 WHEN **UserConsentDeclined** THEN 🟦 **TerminateSession**
10. 🟪 WHEN **UserConsentGranted** THEN 🟦 **PresentDisclaimer** (session-level AI disclaimer)
11. 🟨 **Policyholder** triggers 🟦 **AcknowledgeDisclaimer**
12. 🟧 **DisclaimerAcknowledged** occurred

### Flow: Consent Revocation & Data Deletion

1. 🟨 **Policyholder** triggers 🟦 **RevokeConsent**
2. 🟧 **UserConsentRevoked** occurred
3. 🟪 WHEN **UserConsentRevoked** THEN 🟦 **CheckLegalHolds** (active RiskEvents = implicit hold)
4. 🟪 IF no holds THEN 🟦 **DeletePolicyData**
5. 🟧 **PolicyDataDeleted** occurred
6. 🟪 WHEN **PolicyDataDeleted** THEN 🟦 **ScrubConversationHistory** (including inline policy quotes)
7. 🟧 **ConversationHistoryScrubbed** occurred
8. 🟪 WHEN **ConversationHistoryScrubbed** THEN 🟦 **PurgeDeviceCache**
9. 🟧 **DeviceCachePurgeRequired** occurred → confirmed by **DeviceCachePurgeCompleted** on next sync
10. 🟪 WHEN all deletions complete THEN 🟦 **AnonymizeAuditRecords** (PII stripped, structure preserved)
11. 🟧 **AnonymizationCompleted** occurred
12. 🟧 **AuditLogRecorded** occurred (revocation event itself — anonymized)

## Aggregates

### Aggregate: PolicyDocument

- 🟨 Actor: Policyholder
- 🟦 UploadPolicyDocument → 🟧 PolicyDocumentUploaded
- 🟦 RetryUpload → 🟧 PolicyDocumentUploaded
- 🟪 Policy: WHEN PolicyDocumentUploaded THEN ValidateDocumentFormat
- 🟪 Policy: WHEN DocumentFormatValidated THEN CheckForDuplicate
- 🟪 Policy: WHEN not duplicate THEN StartOCRProcessing
- Invariants: Document must be a supported format (PDF, image). Max file size enforced. One upload creates exactly one PolicyDocument. Duplicate documents rejected with reference to existing. Password-protected documents rejected with user notification.
- **Championed by**: Dr. Aisha Patel

### Aggregate: PolicyExtraction

- 🟨 Actor: System (automated pipeline)
- 🟦 StartOCRProcessing → 🟧 OCRProcessingStarted → 🟧 OCRCompleted | OCRFailed
- 🟦 ScoreOCRConfidence → 🟧 OCRConfidenceScored
- 🟦 StartPolicyParsing → 🟧 PolicyParsingStarted
- 🟦 ClassifyPolicyType → 🟧 PolicyTypeClassified
- 🟦 ExtractPolicyBlocks → 🟧 CoverageBlockExtracted, ExclusionClauseExtracted, RiderOrEndorsementDetected
- 🟦 ResolveCrossReferences → 🟧 CrossReferenceResolved | CrossReferenceFailed
- 🟦 DetectAmbiguities → 🟧 AmbiguousClauseDetected, ConflictingTermsDetected, NegationPatternDetected
- 🟦 ScoreExtractionConfidence → 🟧 ExtractionConfidenceScored
- 🟦 RequestLLMSummarization → 🟧 LLMSummarizationRequested
- 🟦 CheckGrounding → 🟧 GroundingCheckCompleted | LLMHallucinationDetected
- 🟦 RequestManualReview → 🟧 ManualReviewRequested
- 🟪 Policy: WHEN OCRFailed AND retry_count < 3 THEN ReprocessDocument
- 🟪 Policy: WHEN retry_count ≥ 3 THEN NotifyExtractionFailure
- 🟪 Policy: WHEN LowConfidenceExtractionFlagged OR AmbiguousClauseDetected OR LLMHallucinationDetected THEN RequestManualReview
- 🟪 Policy: GroundingCheckCompleted must GATE PolicySummaryGenerated — no summary without grounding pass
- Invariants: Extraction pipeline is stateful and ephemeral — tracks OCR, parsing, and LLM stages independently. Confidence scores propagate from OCR through extraction through summarization. Negation patterns require multi-pass validation. Manual review queue must include severity tier. A single PolicyExtraction is tied to exactly one PolicyDocument.
- **Championed by**: Dr. Aisha Patel

### Aggregate: PolicyKnowledge

- 🟨 Actor: System (automated after successful extraction)
- 🟦 PersistExtractedData → 🟧 ExtractedDataPersisted
- 🟦 GeneratePolicySummary → 🟧 PolicySummaryGenerated (only if grounding passes)
- 🟦 CachePolicyLocally → 🟧 PolicyCacheUpdated
- 🟦 InvalidateStaleKnowledge → 🟧 PolicyKnowledgeInvalidated (when policy re-extracted)
- 🟪 Policy: WHEN PolicySummaryGenerated THEN PersistExtractedData
- 🟪 Policy: WHEN ExtractedDataPersisted THEN CachePolicyLocally
- 🟪 Policy: WHEN PolicyKnowledge republished THEN InvalidateStaleKnowledge on dependent CoverageAssessments and ActionGuidance
- Invariants: PolicyKnowledge must always carry per-item confidence scores. Coverage items must reference source page/section for citation. PolicyKnowledge cannot exist without a parent PolicyDocument. Republished PolicyKnowledge invalidates all downstream assessments and guidance. Published via RAG with source-page references.
- **Championed by**: Maria Santos, Dr. Aisha Patel

### Aggregate: RiskEvent

- 🟨 Actor: Policyholder
- 🟦 ReportRiskEvent → 🟧 RiskEventReported
- 🟦 CategorizeRiskEvent → 🟧 RiskEventCategorized
- 🟦 EstablishLossDate → 🟧 LossDateEstablished
- 🟦 ClassifyCauseOfLoss → 🟧 CauseOfLossClassified
- 🟪 Policy: WHEN RiskEventReported THEN CategorizeRiskEvent (immediate)
- 🟪 Policy: WHEN RiskEventCategorized THEN EstablishLossDate
- 🟪 Policy: WHEN RiskEventCategorized THEN GenerateEmergencyGuidance (parallel — immediate, no coverage wait)
- Invariants: A RiskEvent must have an incident type classification. Loss date is mandatory for coverage analysis. A RiskEvent creates an implicit legal hold on associated data (blocks deletion cascade). The same RiskEvent can span multiple conversations over time.
- **Championed by**: Maria Santos

### Aggregate: CoverageAssessment

- 🟨 Actor: System (automated after risk event categorized)
- 🟦 AnalyzeCoverage → 🟧 CoverageAnalysisCompleted
- 🟦 ApplyExclusions → 🟧 ExclusionApplied
- 🟦 CheckExclusionExceptions → 🟧 ExclusionExceptionIdentified (ensuing loss doctrine)
- 🟦 ScoreAccuracyConfidence → 🟧 AccuracyConfidenceLevelReturned
- 🟦 FlagMisleadingGuidanceRisk → 🟧 MisleadingGuidanceRiskFlagged
- 🟪 Policy: WHEN CauseOfLossClassified THEN AnalyzeCoverage (against PolicyKnowledge with confidence passthrough)
- 🟪 Policy: WHEN CoverageAnalysisCompleted THEN ApplyExclusions
- 🟪 Policy: WHEN ExclusionApplied THEN CheckExclusionExceptions
- 🟪 Policy: WHEN confidence < threshold THEN FlagMisleadingGuidanceRisk → route to human review, NEVER deliver low-confidence determination
- 🟪 Policy: CoverageAssessment must receive and record PolicyKnowledge confidence scores — low confidence → flag as ambiguous, never give definitive answer
- Invariants: CoverageAssessment is an independent AI determination record — separate from RiskEvent for regulatory auditability. Must record model version, input PolicyKnowledge version, and confidence at time of assessment. Concurrent causation MUST be flagged for human review, never resolved by AI. CoverageAssessment invalidated when underlying PolicyKnowledge is republished.
- **Championed by**: Maria Santos, Dr. Aisha Patel, Robert Kimura

### Aggregate: ActionGuidance

- 🟨 Actor: System (automated — emergency immediate, coverage-aware deferred)
- 🟦 GenerateEmergencyGuidance → 🟧 EmergencyGuidanceGenerated (immediate — no coverage wait)
- 🟦 GenerateGuidanceSteps → 🟧 GuidanceStepGenerated (coverage-aware — after CoverageAssessment)
- 🟦 CheckRegulatoryCompliance → 🟧 RegulatoryComplianceChecked (pre-delivery gate)
- 🟦 RecordModelVersion → 🟧 ModelVersionRecorded
- 🟦 AttachDisclaimer → 🟧 DisclaimerAttached (jurisdiction-specific)
- 🟦 PresentGuidanceStep → 🟧 GuidanceStepPresented
- 🟦 CreateAuditRecord → 🟧 AIGuidanceAuditRecordCreated
- 🟪 Policy: WHEN RiskEventCategorized THEN GenerateEmergencyGuidance (immediate — safety steps first)
- 🟪 Policy: WHEN CoverageAnalysisCompleted AND RegulatoryComplianceChecked THEN GenerateGuidanceSteps
- 🟪 Policy: RegulatoryComplianceChecked is a pre-delivery GATE, not a post-delivery reaction
- 🟪 Policy: WHEN GuidanceStepGenerated THEN RecordModelVersion THEN AttachDisclaimer
- 🟪 Policy: WHEN GuidanceStepPresented THEN CreateAuditRecord (input, output, model version, disclaimer version, compliance result)
- 🟪 Policy: UnauthorizedPracticeRiskFlagged ("you should file" vs "your policy includes") MUST suppress response and escalate
- Invariants: Emergency guidance fires BEFORE coverage analysis — safety steps must never wait for AI analysis. Every guidance response must include a jurisdiction-specific disclaimer. Guidance steps are ordered and presented one at a time with user acknowledgment. "Temporary repair authorized" must NEVER appear — chatbot cannot authorize. Bodily injury events MUST escalate to human. ActionGuidance invalidated when underlying CoverageAssessment is invalidated. Different liability surface from CoverageAssessment — different disclaimer profiles, different retention requirements.
- **Championed by**: Maria Santos, James Chen, Robert Kimura

### Aggregate: Conversation

- 🟨 Actor: Policyholder
- 🟦 StartConversation → 🟧 ConversationStarted
- 🟦 ResumeConversation → 🟧 ConversationResumed
- 🟦 SendMessage → 🟧 UserMessageReceived
- 🟦 ClassifyIntent → 🟧 IntentClassified (policy Q&A | risk event report | out-of-scope)
- 🟦 AssembleConversationContext → 🟧 ConversationContextAssembled (RAG retrieval from PolicyKnowledge)
- 🟦 GenerateResponse → 🟧 BotResponseGenerated
- 🟦 AttachDisclaimer → 🟧 DisclaimerAttached (on guidance/coverage responses only)
- 🟦 DeliverResponse → 🟧 BotResponseDelivered
- 🟦 PresentSuggestedActions → 🟧 SuggestedActionsPresented (max 3)
- 🟦 DetectConfusion → 🟧 UserConfusionDetected
- 🟦 RequestClarification → 🟧 ClarificationRequested
- 🟦 DetectRepetitiveLoop → 🟧 RepetitiveLoopDetected
- 🟦 IntervenWithLoopBreaker → 🟧 LoopBreakerIntervened (offer human handoff)
- 🟦 EndConversation → 🟧 ConversationEnded
- 🟪 Policy: WHEN UserMessageReceived THEN ClassifyIntent
- 🟪 Policy: WHEN IntentClassified THEN AssembleConversationContext THEN GenerateResponse
- 🟪 Policy: WHEN UserConfusionDetected THEN RequestClarification (simplified language)
- 🟪 Policy: WHEN clarification count ≥ 3 within same topic THEN DetectRepetitiveLoop
- 🟪 Policy: WHEN RepetitiveLoopDetected THEN IntervenWithLoopBreaker
- 🟪 Policy: WHEN PanicInputDetected AND risk = personal-safety THEN TriggerEmergencyEscalation
- 🟪 Policy: Disclaimer presence is a delivery PRECONDITION on guidance/coverage bot messages
- Invariants: A conversation belongs to exactly one user. Messages are append-only within a conversation. Bot responses must include ResponseMetadata value object (prompt version, PolicyKnowledge IDs, context window, model version). The same risk event can span multiple conversations over time. Bot messages quoting policy text verbatim are classified as personal data for deletion purposes.
- **Championed by**: James Chen

### Aggregate: ChatSession

- 🟨 Actor: Policyholder (implicit on app open)
- 🟦 LaunchApp → 🟧 AppLaunched
- 🟦 CheckDeviceIntegrity → 🟧 DeviceIntegrityChecked (jailbreak detection, certificate pinning)
- 🟦 RestoreSession → 🟧 SessionRestored | SessionRestorationFailed
- 🟦 AuthenticateUser → 🟧 UserAuthenticated | AuthTokenRefreshFailed
- 🟦 EstablishWebSocket → 🟧 WebSocketConnectionEstablished | WebSocketConnectionDropped
- 🟦 ActivateOfflineMode → 🟧 OfflineModeActivated
- 🟦 RestoreOnlineMode → 🟧 OnlineModeRestored
- 🟦 FlushOfflineQueue → 🟧 OfflineQueueFlushed
- 🟦 CachePartialResponse → 🟧 PartialResponseCached
- 🟦 ResumeStream → 🟧 StreamResumed
- 🟦 PurgeDeviceCache → 🟧 DeviceCachePurgeCompleted
- 🟪 Policy: WHEN AppLaunched THEN CheckDeviceIntegrity THEN RestoreSession
- 🟪 Policy: WHEN SessionRestored THEN EstablishWebSocket THEN FlushOfflineQueue
- 🟪 Policy: WHEN ConnectivityStateChanged(offline) THEN ActivateOfflineMode
- 🟪 Policy: WHEN ConnectivityStateChanged(online) AND stable 3s THEN RestoreOnlineMode (hysteresis debounce for connectivity flapping)
- 🟪 Policy: WHEN StreamingInterrupted THEN CachePartialResponse; WHEN OnlineModeRestored THEN ResumeStream
- 🟪 Policy: WHEN DeviceCachePurgeRequired received THEN PurgeDeviceCache (consent revocation cascade on-device)
- 🟪 Policy: Offline mode distinguishes cached summaries (safe with stale warning) from RAG-powered responses (unavailable offline). Emergency safety guidance not dependent on policy terms IS available offline.
- Invariants: A ChatSession must have a valid authentication token. Token refresh race with in-flight requests must be handled (queue requests during refresh). Upload chunks use resumable protocol — chunk integrity verified after app kill/restart. Connectivity state changes use hysteresis debounce (3s stable) to prevent flapping. Certificate pinning failure terminates session immediately.
- **Championed by**: Priya Nair

### Aggregate: ConsentRecord

- 🟨 Actor: Policyholder
- 🟦 DetermineJurisdiction → 🟧 JurisdictionDetermined
- 🟦 RecordConsentVersion → 🟧 ConsentVersionRecorded (DPA version for jurisdiction)
- 🟦 GrantConsent → 🟧 UserConsentGranted
- 🟦 DeclineConsent → 🟧 UserConsentDeclined
- 🟦 PresentDisclaimer → 🟧 DisclaimerPresented (session-level AI disclaimer)
- 🟦 AcknowledgeDisclaimer → 🟧 DisclaimerAcknowledged
- 🟦 RevokeConsent → 🟧 UserConsentRevoked
- 🟦 CheckLegalHolds → 🟧 LegalHoldCheckCompleted (active RiskEvents = implicit hold)
- 🟦 DeletePolicyData → 🟧 PolicyDataDeleted
- 🟦 ScrubConversationHistory → 🟧 ConversationHistoryScrubbed (including inline policy quotes in bot messages)
- 🟦 PurgeDeviceCache → 🟧 DeviceCachePurgeRequired → confirmed by DeviceCachePurgeCompleted on next sync
- 🟦 AnonymizeAuditRecords → 🟧 AnonymizationCompleted (PII stripped, audit structure preserved)
- 🟦 DiscloseAutomatedDecisionMaking → 🟧 AutomatedDecisionMakingDisclosed (GDPR Article 22)
- 🟪 Policy: WHEN UserAuthenticated THEN DetermineJurisdiction THEN RecordConsentVersion
- 🟪 Policy: WHEN UserConsentDeclined THEN TerminateSession (no data processing)
- 🟪 Policy: WHEN UserConsentRevoked THEN CheckLegalHolds
- 🟪 Policy: IF no legal holds THEN DeletePolicyData THEN ScrubConversationHistory THEN PurgeDeviceCache THEN AnonymizeAuditRecords
- 🟪 Policy: IF legal hold exists (active RiskEvent) THEN DeferDeletion with notification to user
- 🟪 Policy: Deletion cascade must reach into bot message bodies that quote policy text verbatim — these are personal data
- 🟪 Policy: GDPR Article 22 — if chatbot guidance materially affects user's decision, user can demand human-intelligible explanation
- Invariants: Consent has its own lifecycle — granted, revoked, re-granted. Consent state must be explicitly granted before policy data is retained. Revocation triggers complete data deletion cascade with legal-hold awareness. Consent version (DPA version) and jurisdiction must be recorded at grant time. Deletion cascade includes: policy data, conversation history (including inline policy quotes), device cache, with audit records anonymized (not deleted). Cross-border data transfer flagged per jurisdiction. Consent changes are immutably audit-logged. Offline consent revocation gap: device cache persists until next sync — DeviceCachePurgeRequired event bridges this.
- **Championed by**: Robert Kimura

## Bounded Contexts

### Context: Policy Understanding

- **Aggregates**: PolicyDocument, PolicyExtraction, PolicyKnowledge
- **Upstream dependencies**: User Management (consent status gates data retention)
- **Downstream consumers**: Risk Event Guidance (PolicyKnowledge with per-item confidence scores consumed for coverage analysis via RAG), Conversation Management (PolicyKnowledge referenced in Q&A responses via RAG)
- **Key integration contract**: PolicyKnowledge publishes structured coverage data with per-item confidence scores and source-page references. Consumers MUST act on confidence scores — low confidence items cannot be used for definitive determinations.
- **Internal concerns**: Negation parsing requires multi-pass validation. Table extraction silent failure is a known risk. Policy type misclassification cascades through entire extraction. Rider precedence over base policy requires explicit resolution logic.

### Context: Risk Event Guidance

- **Aggregates**: RiskEvent, CoverageAssessment, ActionGuidance
- **Upstream dependencies**: Policy Understanding (PolicyKnowledge with confidence scores for coverage analysis)
- **Downstream consumers**: Conversation Management (ActionGuidance steps delivered as chat messages with disclaimers)
- **Key integration contract**: CoverageAssessment is an independent AI determination record — separate from RiskEvent for regulatory auditability. ActionGuidance has two modes: emergency (immediate, no coverage wait) and coverage-aware (after CoverageAssessment). Compliance events (RegulatoryComplianceChecked) are pre-delivery gates, not post-delivery reactions.
- **Internal concerns**: Concurrent causation must always flag for human review, never resolve automatically. CoverageAssessment and ActionGuidance must version-correlate with PolicyKnowledge — stale assessments invalidated on re-extraction. "Unauthorized practice of law/insurance adjusting" risk is the highest-stakes event in the system.

### Context: Conversation Management

- **Aggregates**: Conversation, ChatSession
- **Upstream dependencies**: User Management (user identity), Risk Event Guidance (ActionGuidance steps to deliver), Policy Understanding (PolicyKnowledge for RAG-powered Q&A)
- **Downstream consumers**: Risk Event Guidance (user messages that report incidents via IntentClassified routing)
- **Key integration contract**: Conversation receives ActionGuidance steps with attached disclaimers. Disclaimer presence is a delivery precondition, not an assumption. Streaming partial responses for latency management. Mobile projection is lightweight (messages only, no RAG metadata).
- **Internal concerns**: Confusion detection reliability (false positives on non-native speakers). Emergency escalation false negatives are safety-critical. Abandonment timeout must not fire during live risk events. Bot messages quoting policy text verbatim are personal data for deletion purposes.

### Context: User Management

- **Aggregates**: ConsentRecord
- **Upstream dependencies**: None (root context)
- **Downstream consumers**: Policy Understanding (consent gates data retention and processing), Conversation Management (consent gates conversation history retention), Risk Event Guidance (active RiskEvents create implicit legal holds blocking deletion), ChatSession (DeviceCachePurgeRequired on consent revocation)
- **Key integration contract**: ConsentRecord orchestrates deletion cascades across all contexts. Legal-hold check (active RiskEvents) must precede any deletion. Deletion cascade reaches into bot message bodies containing policy text. Device cache purge bridges offline consent revocation gap.
- **Internal concerns**: Jurisdiction misdetection cascades wrongness across all compliance rules. Most states haven't decided whether AI policy interpretation constitutes "adjusting" or "advising" — regulatory decision could affect product viability overnight.

## Event Flow Diagram

```mermaid
flowchart LR
    subgraph PolicyUnderstanding["Policy Understanding"]
        PH1["🟨 Policyholder"]
        Upload["🟦 UploadPolicyDocument"]
        Uploaded["🟧 PolicyDocumentUploaded"]
        Validate["🟦 ValidateDocumentFormat"]
        Validated["🟧 DocumentFormatValidated"]
        OCR["🟦 StartOCRProcessing"]
        OCRDone["🟧 OCRCompleted"]
        Parse["🟦 StartPolicyParsing"]
        Classify["🟦 ClassifyPolicyType"]
        Classified["🟧 PolicyTypeClassified"]
        ExtBlocks["🟦 ExtractPolicyBlocks"]
        ConfScore["🟦 ScoreExtractionConfidence"]
        ConfScored["🟧 ExtractionConfidenceScored"]
        LLMSum["🟦 RequestLLMSummarization"]
        Ground["🟦 CheckGrounding"]
        GroundDone["🟧 GroundingCheckCompleted"]
        Summary["🟧 PolicySummaryGenerated"]
        Persist["🟦 PersistExtractedData"]
        Persisted["🟧 ExtractedDataPersisted"]
    end

    subgraph RiskEventGuidance["Risk Event Guidance"]
        PH2["🟨 Policyholder"]
        Report["🟦 ReportRiskEvent"]
        Reported["🟧 RiskEventReported"]
        Categorize["🟦 CategorizeRiskEvent"]
        Categorized["🟧 RiskEventCategorized"]
        EmergGuide["🟦 GenerateEmergencyGuidance"]
        EmergDone["🟧 EmergencyGuidanceGenerated"]
        LossDate["🟦 EstablishLossDate"]
        LossDone["🟧 LossDateEstablished"]
        CauseClass["🟦 ClassifyCauseOfLoss"]
        CauseDone["🟧 CauseOfLossClassified"]
        Analyze["🟦 AnalyzeCoverage"]
        Analyzed["🟧 CoverageAnalysisCompleted"]
        Exclude["🟦 ApplyExclusions"]
        Excluded["🟧 ExclusionApplied"]
        GenSteps["🟦 GenerateGuidanceSteps"]
        StepsDone["🟧 GuidanceStepGenerated"]
        Disclaim["🟦 AttachDisclaimer"]
        Disclaimed["🟧 DisclaimerAttached"]
        Audit["🟦 CreateAuditRecord"]
        Audited["🟧 AIGuidanceAuditRecordCreated"]
    end

    subgraph ConversationMgmt["Conversation Management"]
        PH3["🟨 Policyholder"]
        StartChat["🟦 StartConversation"]
        ChatStarted["🟧 ConversationStarted"]
        SendMsg["🟦 SendMessage"]
        MsgRecv["🟧 UserMessageReceived"]
        ClassIntent["🟦 ClassifyIntent"]
        IntentDone["🟧 IntentClassified"]
        Context["🟦 AssembleConversationContext"]
        GenResp["🟦 GenerateResponse"]
        RespDone["🟧 BotResponseDelivered"]
    end

    subgraph UserMgmt["User Management"]
        PH4["🟨 Policyholder"]
        Consent["🟦 GrantConsent"]
        Consented["🟧 UserConsentGranted"]
        Revoke["🟦 RevokeConsent"]
        Revoked["🟧 UserConsentRevoked"]
        Delete["🟦 DeletePolicyData"]
        Deleted["🟧 PolicyDataDeleted"]
        Scrub["🟦 ScrubConversationHistory"]
        Scrubbed["🟧 ConversationHistoryScrubbed"]
    end

    PH1 --> Upload --> Uploaded --> Validate --> Validated --> OCR --> OCRDone --> Parse --> Classify --> Classified --> ExtBlocks --> ConfScore --> ConfScored --> LLMSum --> Ground --> GroundDone --> Summary --> Persist --> Persisted
    PH2 --> Report --> Reported --> Categorize --> Categorized
    Categorized --> EmergGuide --> EmergDone --> Disclaim --> Disclaimed
    Categorized --> LossDate --> LossDone --> CauseClass --> CauseDone --> Analyze --> Analyzed --> Exclude --> Excluded --> GenSteps --> StepsDone --> Audit --> Audited
    PH3 --> StartChat --> ChatStarted --> SendMsg --> MsgRecv --> ClassIntent --> IntentDone --> Context --> GenResp --> RespDone
    PH4 --> Consent --> Consented
    PH4 --> Revoke --> Revoked --> Delete --> Deleted --> Scrub --> Scrubbed

    Persisted -.->|"PolicyKnowledge\n(with confidence)"| Analyze
    Persisted -.->|"PolicyKnowledge\n(RAG)"| Context
    StepsDone -.->|"ActionGuidance\n(with disclaimer)"| RespDone
    EmergDone -.->|"EmergencyGuidance\n(immediate)"| RespDone
    Consented -.->|"Consent gates\ndata retention"| Uploaded
    Revoked -.->|"Deletion cascade"| Deleted

    style Uploaded fill:#FF8C00,color:#fff
    style Validated fill:#FF8C00,color:#fff
    style OCRDone fill:#FF8C00,color:#fff
    style Classified fill:#FF8C00,color:#fff
    style ConfScored fill:#FF8C00,color:#fff
    style GroundDone fill:#FF8C00,color:#fff
    style Summary fill:#FF8C00,color:#fff
    style Persisted fill:#FF8C00,color:#fff
    style Reported fill:#FF8C00,color:#fff
    style Categorized fill:#FF8C00,color:#fff
    style EmergDone fill:#FF8C00,color:#fff
    style LossDone fill:#FF8C00,color:#fff
    style CauseDone fill:#FF8C00,color:#fff
    style Analyzed fill:#FF8C00,color:#fff
    style Excluded fill:#FF8C00,color:#fff
    style StepsDone fill:#FF8C00,color:#fff
    style Disclaimed fill:#FF8C00,color:#fff
    style Audited fill:#FF8C00,color:#fff
    style ChatStarted fill:#FF8C00,color:#fff
    style MsgRecv fill:#FF8C00,color:#fff
    style IntentDone fill:#FF8C00,color:#fff
    style RespDone fill:#FF8C00,color:#fff
    style Consented fill:#FF8C00,color:#fff
    style Revoked fill:#FF8C00,color:#fff
    style Deleted fill:#FF8C00,color:#fff
    style Scrubbed fill:#FF8C00,color:#fff
    style Upload fill:#4A90D9,color:#fff
    style Validate fill:#4A90D9,color:#fff
    style OCR fill:#4A90D9,color:#fff
    style Parse fill:#4A90D9,color:#fff
    style Classify fill:#4A90D9,color:#fff
    style ExtBlocks fill:#4A90D9,color:#fff
    style ConfScore fill:#4A90D9,color:#fff
    style LLMSum fill:#4A90D9,color:#fff
    style Ground fill:#4A90D9,color:#fff
    style Persist fill:#4A90D9,color:#fff
    style Report fill:#4A90D9,color:#fff
    style Categorize fill:#4A90D9,color:#fff
    style EmergGuide fill:#4A90D9,color:#fff
    style LossDate fill:#4A90D9,color:#fff
    style CauseClass fill:#4A90D9,color:#fff
    style Analyze fill:#4A90D9,color:#fff
    style Exclude fill:#4A90D9,color:#fff
    style GenSteps fill:#4A90D9,color:#fff
    style Disclaim fill:#4A90D9,color:#fff
    style Audit fill:#4A90D9,color:#fff
    style StartChat fill:#4A90D9,color:#fff
    style SendMsg fill:#4A90D9,color:#fff
    style ClassIntent fill:#4A90D9,color:#fff
    style Context fill:#4A90D9,color:#fff
    style GenResp fill:#4A90D9,color:#fff
    style Consent fill:#4A90D9,color:#fff
    style Revoke fill:#4A90D9,color:#fff
    style Delete fill:#4A90D9,color:#fff
    style Scrub fill:#4A90D9,color:#fff
    style PH1 fill:#F1C40F,color:#000
    style PH2 fill:#F1C40F,color:#000
    style PH3 fill:#F1C40F,color:#000
    style PH4 fill:#F1C40F,color:#000
```

## Context Map

```mermaid
flowchart TD
    subgraph Core
        UM["User Management\n(ConsentRecord)"]
        PU["Policy Understanding\n(PolicyDocument, PolicyExtraction,\nPolicyKnowledge)"]
    end
    subgraph Guidance
        REG["Risk Event Guidance\n(RiskEvent, CoverageAssessment,\nActionGuidance)"]
    end
    subgraph Interface
        CM["Conversation Management\n(Conversation, ChatSession)"]
    end

    UM -->|"consent gates retention\n+ deletion cascade"| PU
    UM -->|"consent gates history\n+ device cache purge"| CM
    UM -->|"legal hold check\n(active RiskEvents)"| REG
    PU -->|"PolicyKnowledge\n(with confidence scores,\nsource-page refs)"| REG
    PU -->|"PolicyKnowledge\n(RAG for Q&A)"| CM
    REG -->|"ActionGuidance\n(with disclaimers)"| CM
    CM -->|"IntentClassified\n(risk event reports)"| REG

    style UM fill:#27AE60,color:#fff
    style PU fill:#4A90D9,color:#fff
    style REG fill:#FF8C00,color:#fff
    style CM fill:#9B59B6,color:#fff
```

## External Systems

- 🩷 **AI/LLM Provider (e.g., Azure OpenAI)**: Generates natural language responses for policy Q&A, coverage analysis, guidance step generation, and policy summarization. Used by Policy Understanding (LLM summarization with grounding checks), Risk Event Guidance (coverage analysis, guidance generation), and Conversation Management (conversational responses). Model version must be recorded per interaction for audit trail.
- 🩷 **OCR/Document Intelligence (e.g., Azure Document Intelligence)**: Extracts text from uploaded policy PDFs and images, including table structure extraction, handwritten annotation detection, and multi-language content handling. Used by Policy Understanding context during the extraction pipeline. Known risks: visible text vs. underlying text layer disagreement, invisible Unicode, custom font encodings.
- 🩷 **Push Notification Service (e.g., Firebase Cloud Messaging)**: Sends follow-up notifications after risk event guidance is completed and proof-of-loss deadline reminders. Used by Risk Event Guidance and Conversation Management contexts.

## Read Models

- 🟩 **PolicySummaryView**: Shows the user a plain-language summary of their policy coverage, exclusions, deductibles, limits, and riders/endorsements. Includes per-item confidence indicators. Used by Policyholder in the policy viewer screen. Served from PolicyKnowledge aggregate. Mobile projection is lightweight (no RAG metadata).
- 🟩 **CoverageCheckView**: Shows whether a specific incident type is covered, partially covered, or excluded — with referenced policy sections and confidence level. Flags ambiguous determinations explicitly. Used during risk event flow. Served from CoverageAssessment aggregate with PolicyKnowledge cross-reference.
- 🟩 **GuidanceStepsView**: Displays the ordered step-by-step action list for a risk event with disclaimers, including both emergency immediate steps and coverage-aware procedural steps. Shows proof-of-loss deadlines when applicable. Used by Policyholder in the chat interface. Served from ActionGuidance aggregate.
- 🟩 **ConversationHistoryView**: Shows past conversations and guidance sessions with full message history. ResponseMetadata (prompt version, PolicyKnowledge IDs, model version) included for transparency. Used by Policyholder for reference. Served from Conversation aggregate.
- 🟩 **ConsentStatusView**: Shows current consent status, jurisdiction, DPA version accepted, data retention info, and deletion request status. Used by Policyholder in settings. Served from ConsentRecord aggregate.

## Hotspots

- 🟥 **Negation parsing in insurance NLP**: The #1 silent killer — "flood damage is NOT covered UNLESS rider 7B is attached" has three layers of conditional negation that most NLP pipelines butcher. Getting any negation layer wrong silently inverts coverage determinations. Requires multi-pass validation with explicit negation-pattern detection. — **Raised by**: Dr. Aisha Patel
- 🟥 **Extraction confidence → guidance confidence passthrough**: If PolicyKnowledge confidence scores don't propagate faithfully through CoverageAssessment to ActionGuidance, the system delivers confident-sounding guidance based on uncertain data. Low confidence must be a first-class field through the entire chain, not metadata that gets dropped. — **Raised by**: Dr. Aisha Patel, Maria Santos, Robert Kimura
- 🟥 **Unauthorized practice of law/insurance adjusting**: Most states haven't decided whether an AI chatbot interpreting policy language constitutes "adjusting" or "advising" — both require a license. "You should file a claim" vs. "your policy includes a claims process" is the difference between licensed activity and information. A regulatory decision could shut the product down overnight. — **Raised by**: Robert Kimura
- 🟥 **Concurrent causation resolution**: When an excluded peril causes a covered peril (e.g., flood causes fire), the "ensuing loss" doctrine means resulting damage IS covered in many jurisdictions. The AI must NEVER resolve concurrent causation — it must flag for human review. Getting this wrong in either direction creates litigation. — **Raised by**: Maria Santos, Robert Kimura
- 🟥 **Consent revocation + offline device cache gap**: When consent is revoked server-side while the app is offline, cached policy data and conversation history persist on-device until next sync. The DeviceCachePurgeRequired event bridges this, but there's an irreducible window where data exists on-device after server-side deletion. — **Raised by**: Priya Nair, Robert Kimura
- 🟥 **Disclaimer integrity through delivery chain**: Disclaimers attached by ActionGuidance could be stripped or lost between Risk Event Guidance context and Conversation Management delivery. Disclaimer presence must be a delivery precondition on Conversation, not an assumption. — **Raised by**: Robert Kimura, James Chen
- 🟥 **Emergency guidance vs. dead-chat latency**: Emergency action guidance must fire BEFORE coverage analysis returns (sub-second), but coverage-aware guidance requires multi-second AI analysis. If these are conflated, users stare at a loading spinner during an emergency. The split into EmergencyGuidance (immediate) and coverage-aware GuidanceSteps (deferred) must be architecturally enforced, not just documented. — **Raised by**: James Chen, Maria Santos
- 🟥 **Version correlation across contexts**: CoverageAssessment and ActionGuidance must version-correlate with the PolicyKnowledge they were based on. If a policy is re-extracted (corrections, re-upload), stale assessments and guidance must be invalidated. Race conditions between re-extraction and in-flight guidance generation are a failure mode. — **Raised by**: Maria Santos, Dr. Aisha Patel
- 🟥 **Proof-of-loss deadline awareness**: Policyholders have a sworn obligation to submit proof of loss within 60 days in most jurisdictions. Carriers routinely deny otherwise valid claims for missing this deadline. The chatbot must surface this deadline prominently, but getting the deadline wrong (wrong jurisdiction, wrong policy type) creates liability. — **Raised by**: Maria Santos
- 🟥 **Trust recovery after confident wrong answer**: One confidently wrong answer about coverage during a crisis drops user trust to near-zero for the entire session. Perceived honesty matters more than accuracy — the system must prefer "I'm not sure" over confident-sounding hedged answers. — **Raised by**: James Chen

## Capability Mapping

| Bounded Context / Aggregate | Spec Capability | Championed By |
|---|---|---|
| Policy Understanding / PolicyDocument | `specs/policy-upload/spec.md` | Dr. Aisha Patel |
| Policy Understanding / PolicyExtraction, PolicyKnowledge | `specs/policy-parsing/spec.md` | Dr. Aisha Patel, Maria Santos |
| Risk Event Guidance / RiskEvent | `specs/risk-event-capture/spec.md` | Maria Santos |
| Risk Event Guidance / CoverageAssessment, ActionGuidance | `specs/guidance-generation/spec.md` | Maria Santos, James Chen, Robert Kimura |
| Conversation Management / Conversation | `specs/chat-conversation/spec.md` | James Chen |
| Conversation Management / ChatSession | `specs/chat-session/spec.md` | Priya Nair |
| User Management / ConsentRecord | `specs/user-consent/spec.md` | Robert Kimura |
