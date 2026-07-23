# ProgramEase — SaaS Platform for Payment Ecosystem Operations

ProgramEase is a multi-tenant SaaS back-office platform purpose-built for payment schemes, issuers, acquirers, and merchants in the African and emerging payments market. It centralises the full lifecycle of payment operations — from transaction processing and dispute management to reconciliation, billing, compliance, and BI.

---

## Core Features

### 1. Dispute Management (Disputease)
Full lifecycle management of Mastercard and Visa disputes:
- Chargeback creation, acknowledgment, reversal, and document management
- Fraud case creation and tracking
- Claim management and case filing (arbitration & compliance)
- Retrieval request processing
- Fee collection and settlement
- Network analytics, bottleneck identification, and SLA breach triage
- Integrated directly with Mastercard Mastercom v6 (Standard + Extended APIs)

### 2. Multi-Source Reconciliation (Reconcilease)
Automated reconciliation across disparate data sources:
- Match transactions from Mastercard SMS, Base II (CTF/ITF), LIS, processor reports, and bulk DMS files
- Exception tirage with intelligent rule-based matching
- Entity portfolio tracking and scheme-currency alignment
- Settlement ledger management and cross-rate currency conversion
- Audit trail for all reconciliation rules and actions

### 3. Dashboard & BI Analytics (Dashease / Reportease)
Dimensional data warehouse with star-schema architecture:
- Real-time KPIs and interactive dashboards
- Cardholder, merchant, and program performance analytics
- Member position tracking and risk/compliance monitoring
- Mastercard and Visa specific reporting
- Export engine (CSV/Excel) for all data tables
- Action item tracking and audit logs

### 4. Billing & Fee Management
Comprehensive fee and billing orchestration:
- Acceptor fee parameters and charge detail calculation
- Merchant Discount Rate (MDR) configuration
- Dynamic Currency Conversion (DCC) rebate management
- Manufacturer and MCBS invoice processing
- Automated bookkeeping entries (daily batch)
- Eligibility calculation and QMR file generation

### 5. Ticketing & Issue Management (Ticketease)
Helpdesk with SLA-driven workflows:
- Ticket lifecycle management with SLA breach triage
- Escalation traces, comments, and document attachments
- Integrated with Jira for external issue tracking
- Reconciliation-specific and report-specific ticket queues
- Full audit trail on all ticket actions

### 6. Client & Program Onboarding
Streamlined multi-tenant onboarding:
- Camunda BPMN workflow orchestration for automated onboarding
- Program, merchant, terminal, and acceptor management
- Primary client codes and numbering schemes
- Role-based access control with 22 hierarchical roles

### 7. Background Job Processing
Scheduled and event-driven processing:
- **Every minute**: Mastercom queue polling, issue creation/closure, reminders
- **Hourly**: Fee charge calculation, issue status updates
- **Daily**: Bookkeeping, currency cross-rate sync, report submissions, email notifications, Keycloak user sync
- **Monthly / Quarterly**: Reporting submissions, eligibility calculation, QMR generation
- **Event-driven**: Per-client itemized processing via BullMQ queues

### 8. Real-Time Notifications
Multi-channel alerting:
- WebSocket gateway (Socket.IO with Redis adapter) for real-time push
- Email notifications via templated (Handlebars) and queued (BullMQ) delivery
- IMAP email receiving and processing
- Unread count tracking and mark-as-read
- Configurable notification rules per user

### 9. System Monitoring & Observability
Enterprise-grade observability:
- Health checks (liveness/readiness endpoints)
- Prometheus metrics and Grafana dashboards
- BullBoard queue administration UI
- Structured logging with Winston + Graylog (GELF)

### 10. Third-Party Integrations
Seamless connectivity with the payment ecosystem:
- **Mastercard**: Mastercom v6 (standard & extended), Currency Conversion (standard & enhanced), OAuth1.0a signing
- **Visa**: Report integration
- **BAM (Bank Al-Maghrib)**: Exchange rate feeds
- **Keycloak**: OIDC/OAuth2 authentication and IAM
- **Camunda**: BPMN workflow engine
- **Jira**: Issue and project management
- **OpenSearch**: Log and data search

### 11. File Processing & Settlement
Bulk financial file ingestion:
- DMS file processing (transactions, fees, administrative, credit, dispute, reversal)
- LIS file format (header/trailer, locale, Mastercard, merchant, switch, Visa data)
- CTF/ITF Base II format parsing
- SFTP transport groups
- Settlement reconciliation detail and summary
- Zip file history tracking

---

## Security & Compliance

- **PCI DSS v4.0.1** — Structured compliance roadmap with formal scoring
- **PAN encryption** — AES-256 via HashiCorp Vault Transit engine
- **Data masking** — Automatic PAN field masking across all outputs and logs
- **RBAC** — 22 hierarchical roles enforced via Keycloak OIDC/OAuth2 (Policy Enforcement Mode)
- **Rate limiting** — NestJS throttler on all API endpoints
- **Helmet.js** — CSP, HSTS, X-Frame-Options, and other security headers
- **Secrets management** — HashiCorp Vault KV store, zero secrets in code

---

## Architecture

| Component | Technology |
|-----------|------------|
| Runtime | Node.js 24+, TypeScript |
| Framework | NestJS 11 (monorepo — 9 apps, 20 shared libraries) |
| Databases | PostgreSQL (5 dedicated databases) |
| ORM | TypeORM |
| Cache & Queue | Redis + BullMQ |
| Auth | Keycloak (OIDC/OAuth2) |
| BPMN | Camunda |
| Search | OpenSearch |
| Container | Docker, AWS ECR/ECS |
| CI/CD | GitHub Actions (lint, test, deploy) |

---

## Deployment

- Multi-stage Docker builds with independent application images
- One-click deployment scripts per application
- Horizontal scaling via Socket.IO Redis adapter
- AWS ECR/ECS ready
- 90% test coverage threshold enforced

---

ProgramEase is built for the African payments ecosystem — handling the complexity of multi-scheme, multi-currency, and multi-entity payment operations in a single unified platform.
