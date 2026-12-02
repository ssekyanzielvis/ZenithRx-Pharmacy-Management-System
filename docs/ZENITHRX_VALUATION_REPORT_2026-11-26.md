# ZenithRx Pharmacy Management System

## Indicative software asset and production business valuation

**Valuation date:** 26 November 2026  
**Currency:** Uganda shillings (UGX)  
**Prepared from:** repository inspection, documented engineering evidence, current market references, and stated production assumptions  
**Status:** Management planning estimate; not an independent certified valuation, tax valuation, audit opinion, investment offer, or guarantee of sale price

---

## 1. Executive valuation opinion

ZenithRx is a broad, technically ambitious pharmacy software platform rather than a simple point-of-sale application. It combines pharmacy operations, inventory and batch control, prescriptions and dispensing, payments and financial records, procurement, patient self-service, administration, security controls, database migrations, testing, accessibility work, and deployment documentation.

Its present value must be viewed through more than one lens:

| Valuation basis | Indicative value | Central planning value | Meaning |
| --- | ---: | ---: | --- |
| **Technical replacement cost today** | **UGX 440 million – 910 million** | **UGX 635 million** | Estimated cost for a competent multidisciplinary team to recreate the evidenced system and documentation. |
| **Current fair software/IP value, as-is** | **UGX 280 million – 560 million** | **UGX 420 million** | Present transferable asset value after discounting unresolved release, dependency, hosted-integration, backup, compliance, and commercial risks. |
| **Production-ready software asset, before proven revenue** | **UGX 550 million – 1.10 billion** | **UGX 750 million** | Estimated value after closing release blockers, completing staging acceptance, hardening operations, and establishing real backup/monitoring evidence. |
| **Production SaaS business with 75 paying pharmacies** | **UGX 900 million – 1.58 billion** | **UGX 1.13 billion** | Revenue-based enterprise value at assumed UGX 450 million ARR and a 2.0x–3.5x private SaaS multiple. |
| **Scaled SaaS business with 200 paying pharmacies** | **UGX 3.12 billion – 6.24 billion** | **UGX 4.68 billion** | Revenue-based enterprise value at assumed UGX 1.56 billion ARR and a 2.0x–4.0x multiple. |

### Recommended headline value today

For internal planning, founder discussions, grant applications, or an early strategic conversation, a reasonable current headline is:

> **UGX 420 million current software/IP value**, supported by an estimated **UGX 635 million replacement cost**, subject to a formal technical due-diligence review.

This does **not** mean a buyer will automatically pay UGX 420 million. A buyer pays for transferable rights, maintainability, demonstrated customer demand, recurring revenue, compliance, team continuity, and reduced execution risk. Historical effort and replacement cost establish economic substance, while revenue and risk determine transaction value.

### Recommended headline value after production readiness

If all documented release blockers are closed and the product is genuinely operating in a controlled production environment, but it still has no proven recurring revenue, the appropriate planning range is:

> **UGX 550 million to UGX 1.10 billion**, with **UGX 750 million** as a defensible central software-asset estimate.

Once ZenithRx has paying pharmacies, the recurring-revenue method becomes more important than development cost. At 75 paying pharmacies under the assumptions in this report, a central enterprise value of approximately **UGX 1.13 billion** becomes supportable. At 200 paying pharmacies, the central scenario rises to approximately **UGX 4.68 billion**.

---

## 2. What has been valued

The valuation covers the software and related intellectual work evidenced in this repository:

- Pharmacy management application.
- Patient application and public patient landing experience.
- Administrator and role-aware workspaces.
- Inventory, medicine, batch, FEFO, expiry, recall, quarantine, transfer, procurement, receiving, adjustment, and reconciliation workflows.
- Prescription lifecycle, pharmacist verification, partial dispensing, clinical intervention, override, and audit controls.
- Point of sale, payments, callbacks, receipts, refunds, voids, cash and financial reconciliation.
- Patient identity, medicine search, prescription upload, pharmacy orders, status tracking, notifications, and privacy boundaries.
- Express backend routes and server-side authorization.
- Supabase/PostgreSQL schema, migrations, functions, constraints, indexes, and RLS policies.
- Automated security, transaction, inventory, clinical, payment, patient API, browser, accessibility, performance, and operations tests.
- Design system, responsive layouts, accessibility foundations, operational runbooks, migration instructions, audit reports, and release-readiness evidence.

The detailed engineering record is available in [ZenithRx engineering work record](ZENITHRX_ENGINEERING_RECORD.md). The current production decision remains documented in [Phase 9 release readiness](operations/RELEASE_READINESS.md).

### Measured repository indicators

| Indicator | Measured quantity |
| --- | ---: |
| Repository files excluding dependencies and generated builds | 494 |
| TypeScript files | 202 |
| React TSX files | 128 |
| SQL files | 55 |
| Application TypeScript/TSX files under `src` | 275 |
| Ordered Supabase migrations | 52 |
| Automated `.test.ts` and `.spec.ts` files under test scripts | 21 |
| Markdown technical documents under `docs` | 35 before this valuation report |
| Recorded project history inspected | 3 August–25 November 2026 |

File and line counts are supporting complexity indicators, not a valuation formula. Generated code, duplicated logic, inactive modules, or low-quality code can increase counts without increasing value. The valuation therefore also considers architecture, transaction safety, security, evidence, release risk, and commercial usability.

---

## 3. Economic and market basis

### Exchange-rate basis

The conversion reference used for USD-denominated infrastructure and international benchmarks is **UGX 4,259.52 per USD**, the Uganda Revenue Authority income-tax exchange rate reported for 26 November 2026. The Bank of Uganda also publishes daily official exchange-rate information. Exchange movement can materially change imported cloud and software costs.

Sources:

- [Uganda Revenue Authority exchange rates](https://ura.go.ug/en/exchange-rates/)
- [Bank of Uganda exchange rates](https://bou.or.ug/interest_rates_exchange_rates)

### Uganda technology labour benchmarks

The 2026 Uganda Salary Guide reports these Kampala monthly gross ranges:

- Mid-level software engineer: **UGX 2.5 million–6.0 million**.
- Senior software engineer: **UGX 5.0 million–10.0 million**.
- Product manager: **UGX 3.0 million–7.0 million**.
- DevOps/cloud engineer: **UGX 3.0 million–7.5 million**.
- UI/UX designer: **UGX 1.5 million–4.0 million**.

These are employee salary figures. A replacement-cost model must add employer costs, equipment, management, specialist scarcity, quality assurance, security expertise, rework, paid tooling, leave, recruitment, and delivery risk. For that reason, the loaded monthly rates in this report are above gross salary.

Source: [Uganda Salary Guide 2026 – Technology](https://uganda.mimusjobs.com/uganda-salary-guide/?sector=Technology)

### SaaS transaction benchmarks

Published 2026 benchmarks vary widely. One consolidated market review reports:

- Median disclosed SaaS acquisition: approximately **4.0x trailing revenue**.
- Public SaaS median: approximately **3.2x trailing revenue** in the cited quarter.
- Small software/SaaS businesses sold from 2021–2025: median approximately **1.51x revenue** and **3.12x seller discretionary earnings**.

ZenithRx is currently small, private, pre-revenue in the evidence supplied, concentrated in one geography, and not yet production-certified. Accordingly, this report uses conservative scenario multiples of **1.5x–4.0x ARR**, depending on customer count, retention, growth, operating evidence, and risk. It does not apply high public-company multiples.

Source: [2026 SaaS valuation benchmark review](https://advisorsandcapital.com/guides/saas-software-valuation-multiples/)

---

## 4. Replacement-cost valuation

### Estimated professional effort

The repository was developed over a compressed calendar period, with extensive tool assistance. Calendar time and human effort are not the same. The correct economic question is what a competent team would need to reproduce, validate, document, and hand over the same scope today.

The following effort model totals **55 person-months**. It recognizes parallel disciplines and the healthcare/financial risk profile.

| Discipline | Estimated person-months | Low loaded rate/month | Base loaded rate/month | High loaded rate/month | Base cost |
| --- | ---: | ---: | ---: | ---: | ---: |
| Product architecture and technical leadership | 5 | UGX 10m | UGX 14m | UGX 18m | UGX 70m |
| React/frontend engineering | 12 | UGX 6m | UGX 9m | UGX 13m | UGX 108m |
| Backend, database, migrations, and RLS | 15 | UGX 7m | UGX 10m | UGX 15m | UGX 150m |
| Application security and privacy engineering | 5 | UGX 9m | UGX 13m | UGX 18m | UGX 65m |
| QA, automation, accessibility, and performance | 7 | UGX 5m | UGX 7m | UGX 10m | UGX 49m |
| DevOps, deployment, monitoring, and recovery | 4 | UGX 7m | UGX 10m | UGX 14m | UGX 40m |
| Product/UX design and research | 4 | UGX 4m | UGX 6m | UGX 9m | UGX 24m |
| Pharmacy/clinical/financial domain review | 3 | UGX 5m | UGX 8m | UGX 12m | UGX 24m |
| **Direct professional effort** | **55** |  |  |  | **UGX 530m** |

Direct effort across the low/base/high rates is approximately **UGX 366 million / UGX 530 million / UGX 759 million**. Adding 20% for delivery management, equipment, software tools, coordination, rework, and contingency produces:

| Replacement-cost case | Amount |
| --- | ---: |
| Low | UGX 439 million |
| Base | UGX 636 million |
| High | UGX 911 million |

Rounded valuation range: **UGX 440 million–910 million**.

### Why the replacement cost is material

The cost is driven by breadth and risk, not simply the number of screens. ZenithRx contains multi-tenant authorization, healthcare information, pharmacist-controlled operations, batch-level inventory, concurrent stock mutation, payment idempotency, refund/void logic, patient privacy, audit records, 52 migrations, RLS, automated test harnesses, and operational documentation. Recreating those controls responsibly requires senior backend, database, security, QA, and domain expertise.

### What reduces replacement cost

- Open-source frameworks and libraries reduce foundational engineering expense.
- AI-assisted development can compress implementation time.
- Some specialist screens and legacy services are not fully integrated or production-verified.
- Existing components may contain duplication or require simplification.
- A narrower first commercial release could exclude lower-priority modules.

### What increases replacement cost

- Healthcare, payment, privacy, and inventory errors have significant consequences.
- A new team must learn the domain, architecture, migration history, and operational risks.
- Security, tenant isolation, backup, reconciliation, and audit evidence require specialist review.
- Production acceptance needs real pharmacy, payment-provider, database, and licensed-clinician participation.

---

## 5. Current as-is software/IP value

Replacement cost is not identical to fair market value. ZenithRx presently has valuable code and documentation, but the release-readiness report explicitly blocks production deployment.

### Value-positive factors

- Broad end-to-end pharmacy and patient feature coverage.
- Purpose-built Ugandan pharmacy context and multi-role workflows.
- Multi-tenant architecture and server-side security remediation.
- Durable transaction/RLS work for inventory, prescriptions, POS, payments, and patient data.
- Significant automated regression coverage and isolated migration tests.
- Responsive design system and accessibility work.
- Detailed audit, migration, deployment, recovery, and operational documentation.
- Successful pharmacy, backend, and patient production builds.
- Transferable technical foundation for SaaS, hosted single-tenant, or enterprise licensing.

### Value discounts applied

- Production release is formally blocked.
- Current dependency audit has recorded critical/high findings requiring remediation and retesting.
- No hosted staging acceptance evidence is attached.
- No completed real backup-and-restore drill exists.
- No proven payment-sandbox, object-storage, monitoring, or alerting acceptance exists.
- No verified paying-customer revenue, retention, churn, gross margin, or customer-acquisition data exists.
- Clinical rules require licensed-pharmacist validation.
- No complete legal IP-chain, third-party licence, trademark, tax, or regulatory opinion was supplied.
- Founder/key-person dependence and maintainability risk remain unpriced until handover testing.
- The main pharmacy bundle remains large and requires performance work.

After applying a substantial execution and marketability discount to replacement cost, the indicative current software/IP value is:

> **UGX 280 million–560 million; central planning value UGX 420 million.**

This assumes the seller owns or can validly transfer all relevant code, branding, documentation, database designs, and commercial rights. If ownership or third-party licence review fails, value can fall sharply.

---

## 6. Cost to reach credible production readiness

The following is an estimated completion budget, not a claim that spending alone guarantees approval:

| Production-readiness activity | Estimated range |
| --- | ---: |
| Dependency remediation, security review, penetration testing, and regression | UGX 35m–90m |
| Hosted staging, environment hardening, CI/branch protection, and deployment rehearsal | UGX 30m–75m |
| Migration compatibility review, DBA work, backup tooling, and real restore drill | UGX 30m–85m |
| Payment sandbox, email/SMS, storage, observability, and integration acceptance | UGX 25m–70m |
| Pharmacy UAT, clinical review, accessibility review, scanner/tablet testing, and training | UGX 35m–100m |
| Legal/privacy/licensing documentation and operational policies | UGX 15m–45m |
| Launch contingency and three months of early operational support | UGX 45m–120m |
| **Estimated additional readiness investment** | **UGX 215m–585m** |

The wide range reflects unknown provider contracts, compliance scope, customer support commitments, production load, data migration volume, and whether the delivery team is local, regional, or international.

Combining the demonstrated asset with completed production hardening supports an estimated production-ready software asset value of **UGX 550 million–1.10 billion**, before proven recurring revenue.

---

## 7. Production infrastructure and operating-cost estimate

Infrastructure is an operating cost, not automatically part of the software's asset value. However, a buyer or investor must fund it to operate the platform.

Current public reference pricing includes:

- DigitalOcean Basic Droplet: **USD 24/month** for 2 vCPU, 4 GiB RAM, 80 GiB SSD and included transfer.
- Supabase Pro: **from USD 25/month**, including one project, 8 GB database disk, 100 GB file storage, 250 GB egress, and seven-day daily-backup retention.
- Supabase Team: **from USD 599/month**, adding controls and longer backup/log retention.

At UGX 4,259.52/USD, USD 24 is approximately UGX 102,000 and USD 25 is approximately UGX 106,000 before taxes, payment charges, excess usage, and exchange-rate movement. The server alone is inexpensive; reliable healthcare operations require people, monitoring, backup verification, security, support, communications, and redundancy.

Sources:

- [DigitalOcean Droplet pricing](https://www.digitalocean.com/pricing/droplets)
- [Supabase pricing](https://supabase.com/pricing)

### Estimated monthly operating envelopes

| Cost area | Controlled launch | Growth operation | Higher-assurance operation |
| --- | ---: | ---: | ---: |
| Application compute/load balancing | UGX 0.2m | UGX 0.8m | UGX 2.5m |
| Database/auth/storage/backups | UGX 0.3m | UGX 1.2m | UGX 4.0m |
| Object storage/CDN/egress | UGX 0.1m | UGX 0.5m | UGX 1.5m |
| Logs, uptime, errors, alerting, and security tools | UGX 0.3m | UGX 1.0m | UGX 3.0m |
| Email, SMS/WhatsApp, domains, certificates, and provider fees | UGX 0.4m | UGX 1.5m | UGX 4.0m |
| Backup verification and offsite retention | UGX 0.2m | UGX 0.7m | UGX 2.0m |
| Technical operations and customer support labour | UGX 2.0m | UGX 5.0m | UGX 12.0m |
| Contingency and variable usage | UGX 0.5m | UGX 1.3m | UGX 3.0m |
| **Estimated monthly total** | **UGX 4.0m** | **UGX 12.0m** | **UGX 32.0m** |
| **Estimated annual total** | **UGX 48m** | **UGX 144m** | **UGX 384m** |

These budgets exclude payment transaction charges, taxes, sales commissions, office costs, founder salaries, major data migration, 24/7 staffed support, insurance, and extraordinary incident response. Actual quotations must replace these planning allowances before investment or pricing decisions.

---

## 8. Production SaaS business valuation scenarios

### Assumed commercial packages

These are valuation assumptions, not approved ZenithRx prices:

| Illustrative package | Assumed monthly subscription |
| --- | ---: |
| Small independent pharmacy | UGX 250,000–350,000 |
| Standard pharmacy with core PMS, inventory, POS, and patient connection | UGX 450,000–650,000 |
| Multi-branch/advanced pharmacy | UGX 1.0m–2.0m plus implementation |
| One-time onboarding, migration, configuration, and training | UGX 0.5m–5.0m depending on complexity |

One-time implementation income is useful cash flow but should not be treated as ARR unless it is contractually recurring.

### Recurring-revenue scenarios

| Scenario | Paying pharmacies | Average monthly recurring revenue per pharmacy | MRR | ARR | Applied multiple | Indicative enterprise value |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Early market proof | 25 | UGX 350,000 | UGX 8.75m | UGX 105m | 1.5x–2.5x | UGX 158m–263m |
| Established national niche | 75 | UGX 500,000 | UGX 37.5m | UGX 450m | 2.0x–3.5x | UGX 900m–1.575b |
| Scaled operation | 200 | UGX 650,000 | UGX 130m | UGX 1.56b | 2.0x–4.0x | UGX 3.12b–6.24b |
| Regional/multi-branch scale | 500 | UGX 750,000 | UGX 375m | UGX 4.50b | 2.5x–4.5x | UGX 11.25b–20.25b |

The 500-customer case is an upside scenario, not a current valuation. It would require evidence of regional product-market fit, strong retention, scalable support, regulatory acceptance, reliable operations, and low customer concentration.

### Costs and margins matter

If a 75-pharmacy operation generates UGX 450 million ARR and spends approximately UGX 144 million per year on the growth infrastructure/support envelope, it has UGX 306 million remaining before sales, implementation, administration, tax, founder compensation, product development, bad debt, and payment fees. A valuation buyer will examine normalized EBITDA and cash requirements, not ARR alone.

### Factors that support the upper multiple

- More than 25% sustainable annual recurring growth.
- Gross revenue retention above 90% and net revenue retention near or above 100%.
- Diversified customer base with no dominant pharmacy chain.
- High gross margin after support, messaging, storage, and provider fees.
- Annual contracts and disciplined collections.
- Demonstrated reductions in expiry loss, stock variance, dispensing delay, or revenue leakage.
- Independently verified security, privacy, backup, availability, and audit controls.
- Strong pharmacy references and low support burden.
- Documented IP ownership and a team able to operate without one founder.

### Factors that force the lower multiple

- No paying customers or mostly unpaid pilots.
- High churn, unpaid invoices, or heavy custom work for every pharmacy.
- One customer contributing a large portion of revenue.
- Weak support, frequent downtime, data-loss risk, or unresolved security findings.
- Clinical, regulatory, privacy, payment, or tax uncertainty.
- Revenue that depends mainly on one-time setup services.
- High cloud/messaging costs or low gross margin.
- Founder-only technical knowledge and incomplete handover.

---

## 9. Strategic value beyond current revenue

ZenithRx may have strategic value to a pharmacy chain, distributor, insurer, healthcare network, payment provider, or regional health-technology company because the platform can connect operational and patient workflows around the same pharmacy record base.

Potential strategic benefits include:

- Reducing expiry and stock-loss exposure through batch/FEFO controls.
- Improving purchasing decisions and supplier visibility.
- Increasing checkout speed and financial traceability.
- Creating auditable prescription and dispensing records.
- Supporting pharmacy-to-patient order and notification channels.
- Enabling multi-branch oversight and role separation.
- Providing a foundation for anonymized operational analytics, subject to lawful governance.
- Reducing the time and risk of building a comparable platform internally.

Strategic value should only be added where a named buyer can actually obtain a synergy. It should not be added to every valuation merely because the capability exists.

---

## 10. Intellectual property and due-diligence conditions

Before presenting this valuation to investors, lenders, buyers, or grant committees, ZenithRx should assemble:

1. Signed founder, employee, and contractor IP assignments.
2. A complete third-party software licence and dependency review.
3. Trademark/domain ownership evidence for the ZenithRx name and brand.
4. A current capitalization table and record of any investor, lender, or revenue-share rights.
5. Customer/pilot contracts, pricing, invoices, collections, churn, and support records.
6. Privacy registration/advice, data-processing agreements, retention rules, and healthcare/regulatory review.
7. Clean hosted CI, staging, penetration-test, migration, backup/restore, and monitoring evidence.
8. A product roadmap and costed plan for closing release blockers.
9. A documented source-code handover and key-person risk plan.
10. Management accounts separating recurring subscription revenue from services and pass-through provider charges.

Without these items, the report is useful for planning but should not be represented as a transaction-ready valuation.

---

## 11. Sensitivity and interpretation

### If the product remains pre-production

Value remains primarily an IP/replacement-cost discussion. Continued development that does not close release or customer risks may increase sunk cost without increasing market value.

### If production readiness is completed but there are no customers

The production-ready asset range of **UGX 550 million–1.10 billion** is reasonable for planning, but a financial buyer may still discount heavily because demand is unproven.

### If customer traction is demonstrated

Recurring revenue, retention, margin, and growth become the strongest value drivers. At that point, actual ARR should replace the hypothetical scenarios in this report.

### If ZenithRx is sold as a one-off installation

The business should be valued more like a software licence and services company. Expected licence fees, implementation margin, maintenance contracts, and support obligations matter more than a SaaS ARR multiple.

### If a strategic buyer acquires the platform

A premium may be justified if ZenithRx eliminates a larger internal build, unlocks a pharmacy network, improves distribution economics, or integrates with an existing patient/payment ecosystem. The premium should be supported by a buyer-specific synergy model.

---

## 12. Final valuation conclusion

ZenithRx has meaningful economic value today because it contains a broad working software base, specialized pharmacy workflows, security and transaction remediation, extensive database work, automated tests, design/accessibility improvements, and unusually detailed technical documentation.

The present system should be discussed using three distinct numbers:

1. **UGX 635 million central replacement cost** — what it would reasonably cost to reproduce the evidenced work with a multidisciplinary team.
2. **UGX 420 million central current software/IP value** — a risk-adjusted estimate in its present pre-production state.
3. **UGX 750 million central production-ready software asset value** — assuming the documented blockers are closed and production operations are independently evidenced, before customer traction.

For a functioning SaaS company, value must then be based on actual recurring revenue:

- At **75 paying pharmacies and UGX 450 million ARR**: approximately **UGX 900 million–1.58 billion**.
- At **200 paying pharmacies and UGX 1.56 billion ARR**: approximately **UGX 3.12 billion–6.24 billion**.

The central conclusion is therefore:

> **ZenithRx is currently an approximately UGX 420 million software/IP asset for planning purposes, with a credible path toward a UGX 750 million production-ready asset and a multi-billion-shilling SaaS enterprise if it achieves verified production operations, paying-pharmacy traction, retention, and healthy margins.**

This valuation should be updated immediately after production-readiness closure and again after the first six to twelve months of paid trading, using actual ARR, churn, retention, gross margin, customer concentration, operating cost, and cash flow.

---

## Appendix A — Valuation formulas

### Replacement cost

`Replacement cost = estimated person-months × loaded monthly specialist rates + delivery overhead and contingency`

Base case:

`UGX 530 million direct effort × 1.20 = UGX 636 million`

### SaaS enterprise value

`Enterprise value = annual recurring revenue × selected private SaaS multiple`

Established scenario:

`75 pharmacies × UGX 500,000/month × 12 = UGX 450 million ARR`

`UGX 450 million × 2.0–3.5 = UGX 900 million–1.575 billion enterprise value`

Scaled scenario:

`200 pharmacies × UGX 650,000/month × 12 = UGX 1.56 billion ARR`

`UGX 1.56 billion × 2.0–4.0 = UGX 3.12 billion–6.24 billion enterprise value`

Enterprise value is not the same as the cash received by shareholders. Equity value must adjust for cash, debt, unpaid taxes, liabilities, working capital, investor rights, and transaction costs.

## Appendix B — Evidence references

- [ZenithRx engineering work record](ZENITHRX_ENGINEERING_RECORD.md)
- [Audit baseline](audit/BASELINE.md)
- [Architecture](audit/ARCHITECTURE.md)
- [Security findings](audit/SECURITY_FINDINGS.md)
- [Data integrity findings](audit/DATA_INTEGRITY_FINDINGS.md)
- [Phase 8 validation](audit/PHASE8_VALIDATION.md)
- [Phase 9 release readiness](operations/RELEASE_READINESS.md)
- [Operations runbook](operations/RUNBOOK.md)
- [Uganda Revenue Authority exchange rates](https://ura.go.ug/en/exchange-rates/)
- [Bank of Uganda exchange rates](https://bou.or.ug/interest_rates_exchange_rates)
- [Uganda Salary Guide 2026](https://uganda.mimusjobs.com/uganda-salary-guide/?sector=Technology)
- [Supabase pricing](https://supabase.com/pricing)
- [DigitalOcean Droplet pricing](https://www.digitalocean.com/pricing/droplets)
- [2026 SaaS valuation benchmark review](https://advisorsandcapital.com/guides/saas-software-valuation-multiples/)

