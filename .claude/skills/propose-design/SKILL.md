---
name: propose-design
description: Before any UI is built or changed, put the design in front of the owner as a canvas — the current screens beside the proposed ones, drawn from injeraye's own tokens — and stop for the owner's choice. Use for every new screen, every change that reshapes a screen, and the first design direction.
argument-hint: [what is being designed, e.g. apply-form]
---

# Propose a design: the owner chooses before anyone builds

**No screen is built or reshaped until the owner has chosen its design on a canvas.** A paragraph gets a nod; the
screen drawn beside the one it replaces gets a decision.

## 1. Know what exists

- Read `docs/design.md` (once it exists) and the tokens in `injeraye-frontend/src/app/tokens.css`. Draw **only** from
  them. Where the tokens do not decide something, mark it on the board as an open question; never invent a colour,
  size or font, and never borrow another product's look.
- Read the requirement in `docs/requirements.md`, the route's contract in `contracts/`, and the words in the area's
  catalogs (`messages/{en,am}.json`). A step the brief describes that does not exist yet is new behaviour: draw it
  as new.

## 2. Capture the current screens

If the screen exists: `./dev up`, sign in as an **invented** person on the development database, and capture it at the
widths that matter for its audience: 360×800 for the public area (cheap Android phones, 3G), 1280×800 for the office
and employer areas. Never capture real personal data. `./dev down` afterwards.

## 3. Draw the proposals

- Call the artifacts guide with `intent: "design"` first, then build one Design artifact with two pages:
  **Current** (screenshots at CSS size) and **Proposed** (2–3 options, drawn from the tokens).
- Draw in **Amharic first** where the audience reads it, and English beside it: Ethiopic runs longer and taller
  (line height at least 1.5). Leave room for both.
- Real `<button>`, `<label>`ed inputs, 44px touch targets, one main action per screen, plain words, restraint over
  decoration. Show the state that carries the decision: the error, the empty list, the field mid-edit.
- For any screen showing a candidate to an employer, show exactly what the disclosure stage allows and nothing more.

## 4. Hand over the decision

Publish once. The reply lists, per option: what it optimises, what it gives up, and the open questions. Name any part
that is architectural (a new route or field, a permission, the disclosure rule). Then **stop**: the choice is the
owner's. After the choice, record it in `docs/design.md` and build only what was chosen.
