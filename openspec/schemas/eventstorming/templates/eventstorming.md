## Session Participants

| Expert | Role | Domain | Key Contribution |
|---|---|---|---|
| <!-- name --> | <!-- role --> | <!-- domain --> | <!-- what they championed --> |

## Session Transcript Summary

### Phase 1: Chaotic Exploration
<!-- Key events discovered by each expert. Notable surprises. -->

### Phase 2: Timeline Ordering
<!-- Duplicates resolved. Naming conflicts. Missing events found. -->

### Phase 3: Commands & Actors
<!-- Command-event mappings. Policies discovered. -->

### Phase 4: Aggregate Debate
<!-- Key disagreements between experts. How boundaries were decided. -->

### Phase 5: Context Mapping
<!-- Cross-context data flows. Potential misunderstandings flagged. -->

---

## Timeline

<!-- Chronological event flow. List domain events in order, showing the full command → event → policy chain. -->

### Flow: <!-- flow name -->

1. 🟨 **<!-- Actor -->** triggers 🟦 **<!-- Command -->**
2. 🟧 **<!-- DomainEvent -->** occurred
3. 🟪 WHEN **<!-- Event -->** THEN 🟦 **<!-- Command -->**

## Aggregates

### Aggregate: <!-- aggregate name -->

- 🟨 Actor: <!-- who triggers commands on this aggregate -->
- 🟦 Command: <!-- CommandName --> → 🟧 Event: <!-- EventName -->
- 🟪 Policy: WHEN <!-- event --> THEN <!-- command -->
- Invariants: <!-- business rules this aggregate enforces -->
- **Championed by**: <!-- which expert(s) shaped this aggregate -->

## Bounded Contexts

### Context: <!-- context name -->

- **Aggregates**: <!-- list of aggregates in this context -->
- **Upstream dependencies**: <!-- other contexts this depends on -->
- **Downstream consumers**: <!-- other contexts that depend on this -->

## Event Flow Diagram

```mermaid
flowchart LR
    subgraph ContextName["<!-- Context Name -->"]
        Actor["🟨 Actor"]
        Cmd1["🟦 Command"]
        Evt1["🟧 Event"]
        Policy1["🟪 Policy"]
    end

    Actor --> Cmd1
    Cmd1 --> Evt1
    Evt1 --> Policy1

    style Evt1 fill:#FF8C00,color:#fff
    style Cmd1 fill:#4A90D9,color:#fff
    style Policy1 fill:#9B59B6,color:#fff
    style Actor fill:#F1C40F,color:#000
```

## Context Map

```mermaid
flowchart TD
    subgraph Upstream
        CtxA["<!-- Context A -->"]
    end
    subgraph Downstream
        CtxB["<!-- Context B -->"]
    end

    CtxA -->|"<!-- relationship -->"| CtxB
```

## External Systems

- 🩷 **<!-- SystemName -->**: <!-- interaction description -->

## Read Models

- 🟩 **<!-- ReadModelName -->**: <!-- what it shows and who uses it -->

## Hotspots

<!-- Open questions, conflicts between experts, risks. Each should note which experts disagreed. -->

- 🟥 <!-- description --> — **Raised by**: <!-- expert name(s) -->

## Capability Mapping

<!-- Map each bounded context / aggregate to a spec capability -->

| Bounded Context / Aggregate | Spec Capability | Championed By |
|---|---|---|
| <!-- context or aggregate --> | `specs/<!-- kebab-case-name -->/spec.md` | <!-- expert --> |
