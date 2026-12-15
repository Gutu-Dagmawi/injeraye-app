# 0010. Automation is another actor

Status: Accepted, 2026-12-15

## Context

In the pilot, people do many steps by hand: confirming a hire, issuing an invoice, recording a payment, following up.
After the pilot, these steps should run by themselves, client by client. The design must allow that without rework.

## Decision

- **Every business step is one action with one home,** for example "confirm placement", "issue invoice", "record
  payment". The action checks the rules, writes the facts and announces what happened as an event.
- **Who triggers an action is separate from the action.** Today a person on a screen; later a scheduled job, a
  provider's callback, or another module hearing an event. The record says which person or which automation acted
  (OP-32).
- **An action cannot run twice by mistake.** Each carries an idempotency key, a value that marks one intent, so a
  repeat gives the same single result.
- **When to act automatically is a setting,** with a default and a per-client override (OP-33). Every client starts on
  manual.
- **Events between modules are kept in the database** until each listener has handled them, so no step is lost.

## Consequences

Good:

- Automating a step means adding a trigger, not rewriting the flow.
- The record always shows whether a person or an automation acted.
- Manual and automatic can run side by side, client by client.

Bad:

- Each action needs an idempotency key and an actor from the first day, even before any automation exists.
- Settings per client add cases to test.
