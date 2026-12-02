# ZenithRx patient platform visual benchmark

Date: 30 November 2026  
Status: approved visual and workflow reference for the patient-platform checkpoints

## Purpose

The five supplied screens establish the target for layout density, hierarchy, navigation consistency, patient-friendly language, responsive card composition, and healthcare presentation. They are design references rather than evidence that the pictured records or capabilities exist in ZenithRx.

The implementation should reproduce the useful interaction patterns using ZenithRx's existing design tokens and authoritative APIs. It must not copy synthetic patient identities, medicine images, stock claims, pharmacy hours, clinical histories, medication instructions, prescription outcomes, conversation history, provider availability, or AI conclusions unless those values come from verified ZenithRx records.

## Preserved references

| Screen | Evidence file | Primary design guidance |
| --- | --- | --- |
| Medicines | `patient-platform-benchmarks/medicines-benchmark.png` | Dense catalogue, prominent search, useful filters, prescription and stock badges, compact medicine cards |
| Pickup list | `patient-platform-benchmarks/pickup-benchmark.png` | Four-stage request journey, medicine review, quantity controls, prescription requirements, persistent order summary |
| Prescriptions | `patient-platform-benchmarks/prescriptions-benchmark.png` | Upload and history split, file summary, pharmacy selection, status progression, pharmacist feedback |
| Health Companion | `patient-platform-benchmarks/health-companion-benchmark.png` | Conversation-oriented layout, quick prompts, persistent composer, contextual safety panel |
| Health profile | `patient-platform-benchmarks/health-profile-benchmark.png` | Structured identity and health sections, provenance badges, privacy controls, account/security grouping |

## Shared visual principles

1. Keep the grouped patient sidebar and compact top bar consistent across every authenticated page.
2. Lead each page with a clear task title, one-line explanation, and the most frequent action.
3. Use compact cards and visible section boundaries instead of long undifferentiated forms.
4. Keep primary actions in predictable positions and show requirements before the patient reaches submission.
5. Use status color together with text and icons; color alone must never communicate meaning.
6. Preserve generous touch targets and collapse multi-column layouts to one column on mobile.
7. Show loading, initial, empty, error, permission, pending, and committed states explicitly.
8. Do not present successful upload, review, order, payment, or AI processing before a trusted backend response confirms it.

## Medicines benchmark mapping

### Implemented in Checkpoint 3

- prominent medicine/barcode search;
- pharmacy filtering;
- result counts;
- compact medicine cards;
- prescription-required and eligible-stock states;
- price, pharmacy, generic name, unit, and quantity from the patient catalogue;
- responsive card grid;
- clear add-to-pickup and detail actions.

### Requires authoritative backend support

- category navigation and category filtering because the patient catalogue does not return category;
- prescription, availability, and sorting filters at API level;
- product photography or pack artwork from a governed asset source;
- favourite medicines and patient-specific saved lists;
- multi-pharmacy availability counts and distance ranking;
- barcode-camera integration with permission, device, and fallback handling;
- last-updated timestamps sourced from catalogue generation or stock records.

These unsupported controls should not be rendered as decorative or client-only filters.

## Pickup benchmark mapping

### Implemented in Checkpoint 3

- selected-medicine review;
- quantity controls and removal;
- four visible stages: review medicines, prescription check, send request, pharmacy review;
- single-pharmacy enforcement;
- reviewed-prescription selection;
- estimated total and payment-at-pharmacy explanation;
- atomic submission and idempotent retry;
- no reservation, payment, delivery, or approval claim before pharmacy confirmation.

### Intentional differences

- Patients cannot choose another pharmacy after adding items because catalogue records and prices are tenant-specific. They return to medicine discovery to start a different pharmacy request.
- Uploading a file directly inside checkout is not allowed. Prescription documents use the protected prescription workflow and must reach `reviewed` status for the same patient and pharmacy.
- “Present prescription at pickup” is not offered because the backend correctly blocks prescription-required order creation without an owned reviewed submission.
- Pharmacy opening hours and counter services are omitted because the current settings endpoint does not provide verified structured values.

## Prescription benchmark for Checkpoint 4

Checkpoint 4 should use the split upload/history composition while preserving these boundaries:

- JPEG, PNG, or PDF only, maximum 10 MB;
- protected signed upload and upload-completion confirmation;
- receiving pharmacy selected from published request-accepting pharmacies;
- status labels mapped exactly from stored submission state;
- pharmacist review notes displayed only from the patient-owned record;
- submission never described as approval, authorization, dispensing, or readiness;
- no invented progression timestamps when the database stores only creation/update times;
- camera capture offered only when browser support and file validation are reliable.

## Health Companion benchmark for a later checkpoint

The three-column conversation pattern is useful, but the pictured experience assumes backend capabilities that are not yet validated. Conversation history, deletion, related-medicine suggestions, persistent context, symptom triage, and follow-up decisions must remain unavailable until patient ownership, retention, provider safety, and Stage B conversation storage are verified.

The safe implementation may include:

- clear quick prompts;
- message hierarchy and persistent composer;
- explicit consent and provider-processing state;
- retryable provider errors translated into patient language;
- urgent-care guidance that is static, reviewed, and non-diagnostic;
- repeated notice that AI output is general information and not professional authorization.

It must not imply that a clinician is live, diagnose a condition, recommend a prescription, rank treatments for the patient, or fabricate related pharmacy stock.

## Health-profile benchmark for a later checkpoint

The structured profile layout should distinguish:

- verified identity fields;
- patient-reported allergies and conditions;
- clinically verified information, if a verified source is later available;
- privacy and consent choices that have durable backend persistence;
- account security actions supported by the identity provider;
- medication history only from an authoritative patient-bound dispensing source.

The current profile has authoritative patient-reported allergy and condition arrays but no complete patient medication-history API, date of birth, gender, verified address, two-factor settings, active-session list, or durable preference/consent endpoint. Those benchmark panels must remain absent until their contracts exist.

## Accessibility expectations

- WCAG 2.2 AA color contrast and focus visibility;
- semantic landmarks and heading order;
- keyboard-operable cards, filters, upload controls, dialogs, and conversation controls;
- status announcements for asynchronous results;
- labels and instructions that survive without placeholder text;
- mobile reflow without horizontal document scrolling;
- reduced-motion support;
- meaningful alternatives for future medicine and illustration assets.

## Approval boundary

These five images are now the accepted visual benchmark for patient-platform work. Checkpoint 4 may use the prescription reference to redesign upload and history. Health Companion and health-profile implementation remain later checkpoints and must satisfy their backend and safety prerequisites before matching the richer benchmark states.
