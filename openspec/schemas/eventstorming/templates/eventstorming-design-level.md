## Design Level Overview

<!-- Summary of aggregate boundaries and bounded contexts established in this phase. -->

## Session Transcript Summary

### Aggregate Debate (Sequential — disagreement is the goal)
<!-- Key disagreements between experts. How boundaries were decided. -->

#### <!-- Expert Name -->
<!-- Aggregates championed, boundaries challenged, invariants identified -->

### Context Mapping (Sequential Per Expert)
<!-- Cross-context data flows. Potential misunderstandings flagged. -->

#### <!-- Expert Name -->
<!-- Context boundary feedback, cross-context dependencies, risks -->

---

## Aggregates

### Aggregate: <!-- aggregate name -->

- **Root entity**: <!-- entity name -->
- **Value objects**: <!-- list -->
- 🟨 Actor: <!-- who triggers commands on this aggregate -->
- 🟦 Commands:
  - <!-- CommandName --> → 🟧 <!-- EventName -->
  - <!-- CommandName --> → 🟧 <!-- EventName -->
- 🟪 Policies:
  - WHEN <!-- event --> THEN <!-- command -->
- **Invariants** (business rules that must NEVER be violated):
  - <!-- invariant description -->
- **Championed by**: <!-- which expert(s) shaped this aggregate -->

## Bounded Contexts

### Context: <!-- context name -->

- **Aggregates**: <!-- list of aggregates in this context -->
- **Ubiquitous Language**: <!-- key terms and their meaning in this context -->
- **Upstream dependencies**: <!-- other contexts this depends on -->
- **Downstream consumers**: <!-- other contexts that depend on this -->

## Context Map

<!-- Relationships between bounded contexts. -->

| Upstream Context | Downstream Context | Relationship | Data/Events Exchanged |
|---|---|---|---|
| <!-- context --> | <!-- context --> | Conformist / ACL / OHS / Shared Kernel | <!-- what flows --> |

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

## Context Map Diagram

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

## Hotspots

<!-- Final hotspots — aggregate boundary disputes, cross-context risks, unresolved questions. -->

- 🟥 <!-- description --> — **Raised by**: <!-- expert name(s) --> — **Resolution**: <!-- how resolved or "NEEDS HUMAN INPUT" -->

## Capability Mapping

<!-- Map each bounded context / aggregate to a spec capability -->

| Bounded Context / Aggregate | Spec Capability | Championed By |
|---|---|---|
| <!-- context or aggregate --> | `specs/<!-- kebab-case-name -->/spec.md` | <!-- expert --> |

## Phase Review Checklist

<!-- Items for human reviewer to validate before proceeding to Specs -->

- [ ] Every aggregate has clear consistency boundaries
- [ ] Aggregate invariants are explicit and testable
- [ ] No aggregate has too many commands (signs it should split)
- [ ] Bounded context groupings match real domain boundaries
- [ ] Context map relationships are appropriate (not everything is Shared Kernel)
- [ ] Cross-context data flows are identified
- [ ] Anti-corruption layers are planned where needed
- [ ] All hotspots are resolved or explicitly marked for human input
- [ ] Capability mapping covers all aggregates
