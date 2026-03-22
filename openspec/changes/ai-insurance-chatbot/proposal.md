## Why

Most insurance policyholders do not read or understand their policy documents, leaving them confused and unprepared when a risk event occurs. This leads to incorrect actions, missed claim requirements, and potential claim rejections. An AI-powered mobile chatbot can bridge this gap by providing instant, policy-specific guidance during critical moments.

## What Changes

- Add mobile chatbot interface for policy Q&A and risk-event guidance
- Add PDF/image policy upload and AI-powered parsing pipeline
- Add structured policy knowledge extraction (coverage, exclusions, limits, procedures)
- Add risk-event detection flow that matches incidents to policy terms
- Add step-by-step action guidance generated from parsed policy data
- Add conversation history and policy document storage per user

## Domain Scope

### Bounded Contexts

- **Policy Understanding**: Uploading, parsing, and extracting structured knowledge from insurance policy documents.
- **Risk Event Guidance**: Identifying the type of incident, matching it against policy coverage, and generating actionable next steps.
- **Conversation Management**: Managing chat sessions, conversation history, and contextual responses.
- **User Management**: User accounts, authentication, and association with uploaded policies.

### Key Actors

- **Policyholder (End User)**: Uploads policy documents, asks questions about coverage, reports risk events, and receives guidance.
- **AI Chat Engine**: Processes user messages, retrieves relevant policy context, and generates responses.
- **Document Parser**: Extracts structured data from uploaded policy PDFs/images.

### External Systems

- **AI/LLM Provider**: Powers natural language understanding and response generation (e.g., OpenAI, Azure OpenAI).
- **OCR/Document Intelligence Service**: Extracts text from scanned policy documents (e.g., Azure Document Intelligence).
- **Push Notification Service**: Sends reminders or follow-up guidance after a risk event is reported.

## Expert Panel

### Expert: Maria Santos — Insurance Claims Advisor
- **Domain**: Insurance claims lifecycle, policy interpretation, coverage disputes
- **Perspective**: Pushes for accuracy in policy interpretation; concerned that AI guidance could mislead users about what's actually covered; wants clear disclaimers and precise language
- **Blind spots**: May over-complicate guidance with legal caveats, making it less actionable for panicked users

### Expert: James Chen — UX/Conversational Designer
- **Domain**: Mobile chat interfaces, conversational AI design, user experience under stress
- **Perspective**: Advocates for simple, calming language and step-by-step flows; wants the chatbot to feel trustworthy and easy to use during a crisis
- **Blind spots**: May underestimate the complexity of policy language and edge cases in coverage interpretation

### Expert: Dr. Aisha Patel — NLP/Document Intelligence Engineer
- **Domain**: PDF parsing, OCR, structured data extraction, LLM prompt engineering
- **Perspective**: Focused on extraction accuracy and handling diverse policy document formats; wants robust error handling when documents are ambiguous or incomplete
- **Blind spots**: May optimize for technical accuracy over user-friendliness of extracted summaries

### Expert: Robert Kimura — Compliance & Regulatory Specialist
- **Domain**: Insurance regulations, data privacy (GDPR/CCPA), AI liability in financial services
- **Perspective**: Insists on disclaimers that the chatbot is not legal advice; concerned about data retention of policy documents; wants audit trails for AI-generated guidance
- **Blind spots**: May introduce friction that reduces the product's core value of being fast and simple

### Expert: Priya Nair — Mobile Platform Architect
- **Domain**: Mobile app architecture, offline capabilities, API design, performance optimization
- **Perspective**: Wants clean API contracts, efficient document upload flows, and responsive chat even on low-bandwidth connections; pushes for offline caching of parsed policy data
- **Blind spots**: May deprioritize domain complexity in favor of architectural elegance

## Impact

- **New mobile app codebase**: React Native or Flutter frontend with chat UI, document upload, and policy viewer
- **Backend API**: Chat orchestration service, document parsing pipeline, policy knowledge store
- **AI/LLM integration**: Prompt engineering for policy Q&A and risk-event guidance; retrieval-augmented generation (RAG) over parsed policy data
- **Data storage**: User accounts, parsed policy structures, conversation history
- **Third-party dependencies**: LLM API, OCR/Document Intelligence API, push notification service
- **No existing systems modified**: This is a greenfield MVP
