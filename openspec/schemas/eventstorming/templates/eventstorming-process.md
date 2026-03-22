## Process Modeling Overview

<!-- Summary of what was added to the Big Picture output in this phase. -->

## Session Transcript Summary

### Commands & Actors (Sequential Per Expert)
<!-- Key command-event mappings discovered. Policies identified. Hotspots raised. -->

#### <!-- Expert Name -->
<!-- Commands mapped, policies discovered, hotspots flagged -->

---

## Command Registry

<!-- First-class catalog of all commands. This is the primary output of Process Modeling.
     Every command that produces a domain event MUST be listed here. -->

### <!-- Domain Area / Flow -->

| Command (🟦) | Triggering Actor (🟨) | Produced Event(s) (🟧) | Preconditions |
|---|---|---|---|
| <!-- CommandName --> | <!-- Actor --> | <!-- EventName --> | <!-- what must be true --> |

## Actor Registry

<!-- All actors (people, systems, schedulers) that issue commands. -->

| Actor (🟨) | Type | Commands Issued | Description |
|---|---|---|---|
| <!-- ActorName --> | person / system / scheduler / policy | <!-- list of commands --> | <!-- what they do --> |

## Policy Registry

<!-- Automatic reactions: WHEN event THEN command. Policies are the "glue" between events and commands. -->

| Policy (🟪) | Trigger Event (🟧) | Issued Command (🟦) | Conditions |
|---|---|---|---|
| <!-- PolicyName --> | <!-- EventName --> | <!-- CommandName --> | <!-- when does this fire --> |

## Read Model Registry

<!-- Data views needed by actors to make decisions or issue commands. -->

| Read Model (🟩) | Used By | Data Shown | Source Events |
|---|---|---|---|
| <!-- ReadModelName --> | <!-- actor or UI --> | <!-- what it displays --> | <!-- events that build it --> |

## External Systems

<!-- Third-party systems that send or receive commands/events. -->

| External System (🩷) | Interaction | Commands/Events | Anti-Corruption Notes |
|---|---|---|---|
| <!-- SystemName --> | inbound / outbound / both | <!-- list --> | <!-- translation concerns --> |

## Updated Timeline

<!-- The Big Picture timeline enriched with commands, actors, and policies.
     Shows the full command → event → policy chain. -->

### Flow: <!-- flow name -->

1. 🟨 **<!-- Actor -->** triggers 🟦 **<!-- Command -->**
2. 🟧 **<!-- DomainEvent -->** occurred
3. 🟪 WHEN **<!-- Event -->** THEN 🟦 **<!-- Command -->**
4. 🟧 **<!-- NextEvent -->** occurred

## Hotspots

<!-- New hotspots from this phase + unresolved hotspots from Big Picture. -->

- 🟥 <!-- description --> — **Raised by**: <!-- expert name(s) -->

## Phase Review Checklist

<!-- Items for human reviewer to validate before proceeding to Design Level -->

- [ ] Every domain event has at least one command that produces it
- [ ] Every command has a clear triggering actor
- [ ] Policies (automatic reactions) are identified for event chains
- [ ] Read models are identified where actors need data to decide
- [ ] External system boundaries are clear
- [ ] Command naming is consistent (imperative verb phrase)
- [ ] No orphan events (events with no producing command)
- [ ] No orphan commands (commands with no resulting event)
- [ ] Hotspots are clearly described for human resolution
