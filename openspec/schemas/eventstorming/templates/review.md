## Domain Model Review

- [ ] All aggregates from EventStorming have clear consistency boundaries
- [ ] Aggregate invariants are explicit and testable
- [ ] No missing domain events in the event flow
- [ ] Commands map to exactly one aggregate
- [ ] Policy triggers and effects are well-defined

## Spec Coverage

- [ ] Every aggregate from EventStorming has a corresponding spec file
- [ ] Every policy has at least one spec requirement
- [ ] Domain events are covered by WHEN/THEN scenarios
- [ ] No EventStorming hotspots left unresolved without justification

## Design Alignment

- [ ] Service boundaries match bounded context boundaries
- [ ] Event contracts are versioned and well-defined
- [ ] Inter-context communication patterns are explicit
- [ ] External system integrations have anti-corruption layers where needed

## Security

- [ ] Authentication and authorization checked for each command
- [ ] Data protection for sensitive domain events
- [ ] Input validation at aggregate boundary

## Performance

- [ ] Event throughput and latency considered
- [ ] Read model query performance acceptable
- [ ] No unbounded aggregates or event chains

## Testing Strategy

- [ ] Each EventStorming scenario maps to at least one test case
- [ ] Integration tests cover cross-context event flows
- [ ] Policy/saga testing strategy defined

## Hotspot Resolution

<!-- List each hotspot from eventstorming.md and its resolution status -->

- [ ] <!-- Hotspot description --> — **Resolution**: <!-- how it was resolved -->
