# Civil Engineer ERP — Task List

Multi-tenant ERP for civil engineering firms (architecture / interior / construction),
with a Super Admin platform owner, per-firm Admin & Staff logins, full customer &
document management, a sortable design gallery, payment/accounting, and a
headless CMS API for the public website.

Each task below must include:
- Backend (DB schema + API endpoints)
- Frontend (UI screens)
- Role-based access rules (who can see/do what)
- Validation & edge cases

---

## 0. Architecture & Roles (Foundation)

- [ ] **0.1 Multi-tenancy model**
  - One platform, many "Firms" (civil engineer businesses) as tenants.
  - Data isolation per firm (firm_id on every table / row-level scoping).
- [ ] **0.2 Role hierarchy**
  - **Super Admin** (platform/website owner)
    - Create/suspend/delete Firms (civil engineer accounts).
    - View subscription/billing status of each firm (if SaaS model).
    - Platform-wide analytics (total firms, total customers, storage used, etc.).
    - Manage global website content via CMS API.
  - **Admin** (the civil engineer / firm owner)
    - Full access to their firm's ERP data only.
    - Create/manage Staff accounts and permissions for their firm.
    - Full CRUD on customers, projects, documents, gallery, payments, reports.
  - **Staff** (employee of a firm)
    - Minimum/restricted access — configurable per staff member, e.g.:
      - Data entry only (site visit reports, progress updates).
      - View-only on customer list.
      - No access to payment/financial data unless explicitly granted.
  - Define a **Permission Matrix** (feature x role) as a config table so Admin
    can fine-tune individual staff permissions beyond the default role.
- [ ] **0.3 Auth**
  - Separate login flows: Super Admin / Admin / Staff (same login screen,
    role resolved after auth).
  - JWT or session-based auth, password reset, optional OTP for mobile.
  - Audit log: who created/edited/deleted what and when (critical since
    multiple staff touch customer data).

---

## 1. Customer Management

- [ ] **1.1 Customer master record**
  - Customer types (tag-able, multi-select since one customer can be more
    than one type):
    - Construction (new build)
    - Interior design
    - Renovation
    - Commercial
  - Core fields: name, contact (phone/email), address, plot/site address,
    area (locality/city), plot size, project type, status (ongoing/
    completed/on-hold), assigned staff/engineer, start date, expected
    completion date.
- [ ] **1.2 Document management per customer**
  - Upload & store, categorized:
    - 3D layout/elevation files
    - 2D layout/floor plan files
    - Government/permission paperwork (approvals, NOCs, licenses)
    - Progress reports (dated entries, photos, notes)
    - Payment receipts/invoices
  - Version history per document (e.g. revised 2D layout v1, v2...).
  - File preview (image/PDF) + download.
- [ ] **1.3 Sorting & filtering of customer list**
  - Year-wise (by project start year / financial year).
  - Area-wise (locality/city/zone).
  - By customer type (construction / interior / commercial).
  - By project status (ongoing / completed / on-hold).
  - By assigned staff/engineer.
  - Combined filters + search by name/phone/plot number.
- [ ] **1.4 Current customer list view**
  - Dashboard list of active/ongoing customers with quick status indicators.
- [ ] **1.5 Progress report module**
  - Timeline/log view per customer: dated updates, site photos, remarks,
    % completion, added by (staff attribution).

---

## 2. Picture Gallery (3D & 2D Design Library)

- [ ] **2.1 Gallery upload & tagging**
  - Upload 3D renders and 2D plans as a searchable library (not tied to a
    specific customer — a portfolio/reference library, separate from
    per-customer documents in section 1.2, though a design can optionally
    link back to the originating customer project).
  - Tag each item with multiple attributes:
    - BHK: 1 BHK, 2 BHK, 3 BHK, 4 BHK, 5 BHK
    - Plot type: Corner plot, Middle plot
    - Plot size (e.g. 30x40, 40x60 — free text + standard presets)
    - Structure type: Duplex, Single floor, Multi-floor
    - Usage type: Residential, Commercial, Commercial + Residential
      (mixed-use), Farm house, Weight bridge, Commercial complex
    - Work type: 3D, 2D
    - Any additional custom tags/categories (extensible tag system, so new
      work types can be added later without a schema change).
- [ ] **2.2 Gallery browsing/filtering**
  - Filter/sort by any combination of the above tags.
  - Grid/list view with thumbnail previews, full-size viewer.
- [ ] **2.3 Gallery visibility control**
  - Mark items as internal-only (ERP library) vs. public (synced to website
    portfolio via CMS API — see section 6).

---

## 2A. AI Prompt Library (Generate 3D/2D Images via AI Tools)

Goal: give every engineer/staff a ready-made, **copy-paste-and-it-works**
prompt to generate exterior 3D elevation renders (and 2D-style concepts)
using external AI tools (ChatGPT/DALL·E, Claude, Midjourney, Stable
Diffusion, Gemini, etc.), without needing to learn prompt engineering.

- [ ] **2A.1 Prompt template engine (the core feature)**
  - A **Prompt Builder** form that reuses the exact same tag taxonomy as
    the gallery (2.1): BHK count, plot type (corner/middle), plot size,
    structure type (duplex/single/multi-floor), usage type (residential/
    commercial/mixed/farm house/weight bridge/commercial complex),
    architectural style (modern, contemporary, traditional Indian,
    colonial, minimalist, etc.), number of floors, facing direction,
    color/material preference (stone cladding, glass, texture paint),
    time-of-day/lighting (daylight, dusk).
  - On selecting tags, the system **auto-composes a final prompt string**
    by filling a template — user never writes a prompt from scratch, just
    picks dropdowns and clicks "Generate Prompt".
  - One-click **Copy to Clipboard** button; optional "Open in ChatGPT /
    Open in Claude" deep link where supported.
  - Each prompt engineered to reliably produce a usable architectural
    exterior render across common AI tools (tested phrasing — see 2A.2).
- [ ] **2A.2 Template library content (seed data)**
  - Store a base template per combination, e.g.:
    > "Photorealistic 3D architectural exterior elevation rendering of a
    > {floors}-floor {structure_type} house on a {plot_type} plot of size
    > {plot_size}, {bhk} BHK {usage_type} building, {style} architectural
    > style, {material} facade finish, landscaped front yard, clear blue
    > sky, {lighting} lighting, camera at eye-level front 3/4 angle, ultra
    > realistic, high detail, architectural visualization, 4K."
  - Tool-specific variants/suffixes appended automatically:
    - Midjourney: add `--ar 16:9 --style raw --v 6` style parameters.
    - Stable Diffusion: add a matching negative prompt block (blurry,
      cartoon, distorted, watermark, text, low quality).
    - ChatGPT/DALL·E/Claude: plain descriptive prompt (no special flags).
  - A small curated prompt set for every tag combination used in the
    gallery taxonomy (1 BHK...5 BHK x corner/middle x duplex/single x
    residential/commercial/farm house, etc.), plus commercial complex and
    weight bridge specific templates (different visual language —
    industrial/structural rather than residential facade).
  - 2D equivalent prompts (floor-plan style: "clean black and white 2D
    architectural floor plan, top-down view, room labels, to scale,
    standard architectural drafting style, {bhk} BHK layout on
    {plot_size} plot...").
- [ ] **2A.3 Prompt management (Admin/Super Admin)**
  - Admin can edit/add/clone templates, mark a tool-specific variant
    active/inactive, and test-preview the final composed string.
  - Super Admin maintains the master/global template library shared
    across all firms; each firm's Admin may optionally override or add
    firm-specific templates (e.g. a signature style phrase).
- [ ] **2A.4 Prompt-to-gallery workflow**
  - After generating the image externally, staff uploads the result back
    into the Picture Gallery (2.1) — the tag selections made in the
    Prompt Builder are **pre-filled automatically** onto the upload form,
    so the image is correctly categorized with zero extra tagging effort.
  - Optionally store the exact prompt text alongside the uploaded image
    (for reproducibility / client reference / regeneration later).
- [ ] **2A.5 Per-customer prompt generation (optional, higher value)**
  - From a customer's project record (1.1), prefill the Prompt Builder
    using that project's actual plot size/BHK/type so staff can generate
    a client-specific concept render in one click, then attach the result
    directly to that customer's 3D documents (1.2).
- [ ] **2A.6 (Future/optional) direct API generation**
  - Instead of manual copy-paste, integrate an image-gen API (OpenAI
    Images API, Stability AI, etc.) so the ERP generates the image
    in-app and auto-saves it to the gallery/customer record — no
    external copy-paste step at all. Treat this as a v2 upgrade once the
    manual prompt-library workflow is validated with real users.

---

## 3. Payments & Accounting

- [ ] **3.1 Payment records per customer**
  - Log payments received (amount, date, mode — cash/UPI/bank
    transfer/cheque/card, milestone/stage, reference/transaction no,
    remarks).
  - Track total project cost (quoted/contract value) vs. paid vs.
    outstanding balance, with revision history if contract value changes
    (e.g. scope change / extra work order).
  - Payment schedule/milestones (e.g. advance, foundation stage, lintel,
    completion) with due dates and auto-flag on overdue milestones.
  - Partial payment & advance adjustment handling.
- [ ] **3.2 Receipt & invoice generation**
  - Auto-generate a printable payment receipt (PDF) per transaction, with
    firm letterhead/logo, signature area.
  - Auto-generate formal **invoices/bills** (not just receipts) —
    itemized (design fee, supervision fee, material, labor), with
    GST/tax fields (CGST/SGST/IGST %, HSN/SAC code) where applicable.
  - Sequential, non-editable invoice numbering per firm per financial year
    (statutory compliance).
  - Credit note / refund note support for corrections.
  - **Print provision**: direct print-friendly view/PDF.
  - **WhatsApp share provision**: share receipt/invoice (PDF/image/link)
    directly to customer's WhatsApp number via WhatsApp Business API /
    click-to-chat link with pre-filled message.
  - Email share provision (secondary channel) as fallback.
- [ ] **3.3 Material & work accounting**
  - Material master list (item, unit, category — cement/steel/sand/
    electrical/plumbing/finishing etc.).
  - Track material purchases per project (item, quantity, rate, cost,
    vendor, invoice/bill no, date).
  - Basic stock/inventory tracking (purchased qty vs. used/issued qty per
    site) if firm stocks material centrally.
  - Vendor/supplier master (name, contact, GSTIN, outstanding payable).
  - Vendor payment tracking (what's paid vs. owed to each supplier).
  - Track labor/contractor payments (contractor master, work order,
    amount paid, pending).
  - Project-level cost summary: material cost + labor cost + other
    expenses (transport, misc.) vs. amount received from customer
    (profit/loss view per project).
- [ ] **3.4 Full accounting module**
  - Chart of accounts (income heads, expense heads, asset/liability heads)
    — configurable per firm.
  - General ledger: every payment/expense/vendor-payment posts to ledger
    automatically (double-entry under the hood, simplified UI on top).
  - Income & Expense tracking firm-wide (not just per-project) — office
    rent, salaries, utilities, software subscriptions, misc. expenses.
  - Bank/cash account tracking with manual reconciliation (mark
    transactions as reconciled against bank statement).
  - Petty cash register for site-level small expenses.
  - TDS tracking on contractor/vendor payments (where applicable), with
    TDS certificate reference.
  - Outstanding/receivables aging report (0-30 / 31-60 / 61-90 / 90+ days).
  - Outstanding payables (to vendors/contractors) aging report.
- [ ] **3.5 Financial & accounting reports**
  - **Yearly report**: income, expenses, profit/loss, project-wise and
    firm-wide, selectable by financial year (e.g. Apr–Mar) or calendar
    year.
  - **Monthly / quarterly reports**: same breakdown, month-wise and
    quarter-wise, with month-over-month / year-over-year comparison.
  - **Custom date-range report** (from-date to to-date, any granularity).
  - Profit & Loss statement (per project and consolidated).
  - Simplified Balance Sheet view (assets, liabilities, capital) if full
    accounting is enabled.
  - Cash flow report (cash in vs. cash out over a period).
  - GST summary report (output tax collected, input tax credit if
    tracked, tax payable) — exportable for CA/accountant filing.
  - Customer-wise ledger/statement (all invoices + payments + balance for
    one customer, printable/shareable).
  - Vendor-wise ledger/statement.
  - Area-wise and project-type-wise revenue/profitability report.
  - Staff/engineer-wise revenue contribution report (projects
    handled/supervised).
  - All reports: export to Excel/PDF, print, and filter by firm (Super
    Admin can view consolidated/cross-firm financial summary; Admin sees
    only their firm).

---

## 4. Work Type Categorization

- [ ] **4.1 Engagement/work-basis tagging on each project**
  - Supervision basis (engineer supervises ongoing construction).
  - Site visit basis only (periodic site visits, no full supervision).
  - 3D/2D design-only basis (no site involvement — design/drafting service
    only).
  - Commercial work (separate category/workflow if needed).
  - Allow a project to combine categories where applicable (e.g. "3D/2D +
    supervision").
- [ ] **4.2 Reporting by work-basis type**
  - Filter customer list / reports by engagement type.

---

## 4A. Leads, Enquiry & Quotation (Pre-Customer CRM)

- [ ] **4A.1 Lead/enquiry capture**
  - Log new enquiries (name, contact, source — referral/website/walk-in/
    social media, requirement summary) before they become a paying
    customer.
  - Lead status pipeline (New → Contacted → Site Visit Done → Quoted →
    Won/Converted → Lost) with reason-for-loss tracking.
- [ ] **4A.2 Estimate/quotation builder**
  - Create itemized estimates (design fee, supervision fee, per-sqft
    construction rate, material allowance) and generate a shareable
    PDF quotation.
  - Quotation versioning (revised quote 1, 2...) and approval status.
  - Convert a won lead directly into a Customer record (1.1), carrying
    over the accepted quotation as the contract value (3.1).
- [ ] **4A.3 Lead reports**
  - Conversion rate, lead source effectiveness, pending follow-ups.

---

## 4B. Scheduling & Calendar

- [ ] **4B.1 Site visit scheduling**
  - Calendar view per staff/engineer: upcoming site visits, meetings,
    inspection dates.
  - Link scheduled visits to a customer/project; mark visit complete with
    notes/photos (feeds into progress report, 1.5).
- [ ] **4B.2 Reminders & alerts**
  - Upcoming payment milestone due, document/license expiry (4C),
    scheduled site visit today, staff task deadline.
  - Delivery via in-app notification, email, and/or WhatsApp.

---

## 4C. Document & Compliance Expiry Tracking

- [ ] **4C.1 Expiry-date fields on permission/approval documents**
  - e.g. building plan approval validity, license renewal dates,
    contractor insurance/license expiry.
  - Auto-reminder before expiry (configurable lead time, e.g. 30 days).
- [ ] **4C.2 Compliance dashboard**
  - At-a-glance list of documents expiring soon / already expired, across
    all customers/projects.

---

## 5. Staff & Permissions Management (Admin-side)

- [ ] **5.1 Staff account CRUD** (Admin creates/edits/deactivates staff).
- [ ] **5.2 Per-staff permission toggles**
  - View/edit customers, view/edit payments, upload documents, manage
    gallery, view reports — each independently toggleable.
- [ ] **5.3 Staff activity log**
  - What each staff member added/edited (ties into audit log from 0.3).
- [ ] **5.4 Staff attendance & basic HR**
  - Daily attendance (present/absent/half-day), optionally geo-tagged
    check-in for site staff.
  - Leave request/approval workflow.
  - Staff master: role/designation, joining date, salary (visible only to
    Admin, never to Staff/other staff).
- [ ] **5.5 Payroll (optional module)**
  - Monthly salary calculation (base + attendance/leave deduction +
    incentive), payslip generation (PDF, printable).
  - Salary payment history, year-wise payroll report/export.

---

## 6. Website Content via API (Headless CMS)

- [ ] **6.1 Public-facing content API** (exposed from ERP backend)
  - Endpoints to manage/serve: homepage content, about/services text,
    public portfolio (from gallery items marked public), testimonials,
    contact info, published blog/news (if needed).
- [ ] **6.2 Admin UI for website content**
  - Admin/Super Admin edits website text/images from within the ERP; no
    separate CMS needed — website just consumes these APIs.
- [ ] **6.3 API security**
  - Public read-only endpoints (portfolio, services) vs. authenticated
    write endpoints (only Admin/Super Admin can push content).
  - Rate limiting / caching for public endpoints.
- [ ] **6.4 Super Admin global content control**
  - Super Admin can manage shared/global site sections (if the website is
    the platform's own marketing site, separate from each firm's own
    portfolio data).

---

## 7. Dashboards & Reports (cross-cutting)

- [ ] **7.1 Super Admin dashboard**
  - Total firms, total customers across platform, storage usage, recent
    signups, firm-wise subscription/billing status.
  - Platform-wide yearly growth report (new firms, new customers, total
    GMV/revenue if platform takes a cut).
- [ ] **7.2 Admin dashboard**
  - Ongoing projects, pending payments, recent activity, staff
    performance snapshot, upcoming site visits/deadlines (4B), expiring
    documents (4C), lead pipeline summary (4A).
  - Key charts: revenue trend (monthly/yearly), project status
    breakdown (pie), area-wise project distribution, top customer-types
    by volume.
- [ ] **7.3 Staff dashboard**: assigned tasks/customers/site-visits only.
- [ ] **7.4 Universal report engine**
  - Every list (customers, payments, gallery, leads, materials, staff)
    supports: date-range filter, year-wise filter, group-by (area/type/
    staff/status), and saved custom filter presets.
  - **Yearly report** as a first-class report type across every module —
    not just accounting: yearly new-customer count, yearly completed-
    project count, yearly gallery additions, yearly lead conversions —
    each with year-over-year comparison.
- [ ] **7.5 Export & print**: all major list/report views exportable to
  Excel/CSV/PDF and print-friendly, with company letterhead on printed
  reports.
- [ ] **7.6 Scheduled/auto reports (optional)**
  - Auto-email or auto-WhatsApp a monthly/yearly summary report to Admin
    at period-end.

---

## 7A. Settings & Customization

- [ ] **7A.1 Firm profile/settings**
  - Firm logo, letterhead, address, GSTIN, signature image — used across
    receipts/invoices/reports.
  - Financial-year start month (e.g. April for India), currency, number
    format.
- [ ] **7A.2 Configurable master lists**
  - Admin can add/edit custom tags for gallery categories (4.1-style
    attributes), material categories, expense heads, lead sources,
    project statuses — without needing a code change.
- [ ] **7A.3 Document/number format templates**
  - Customizable invoice/receipt number prefix & format, quotation number
    format.
- [ ] **7A.4 Data import/export**
  - Bulk import existing customers/materials via Excel/CSV (for firms
    migrating from spreadsheets).
  - Full data export/backup on demand (Admin-initiated).

---

## 8. Non-functional / Technical Tasks

- [ ] **8.1 Tech stack decision** (DB, backend framework, frontend framework,
  file storage for documents/images — e.g. S3-compatible storage).
- [ ] **8.2 File storage strategy** for large volumes of 3D/2D files and
  photos (CDN, thumbnails/compression for gallery).
- [ ] **8.3 Backup & data retention** policy (customer documents are
  business-critical/legal records).
- [ ] **8.4 Mobile responsiveness** (staff likely update progress/photos
  from site via mobile).
- [ ] **8.5 WhatsApp API integration setup** (Business API or click-to-chat,
  decide based on budget/volume).
- [ ] **8.6 Notification system** (optional): payment due reminders,
  progress update reminders.

---

## Suggested Build Order

1. Foundation: multi-tenancy, roles/auth, permission matrix (0.x).
2. Firm settings/customization basics needed early (7A.1–7A.2).
3. Customer management + documents (1.x).
4. Payments, receipts, invoices incl. print/WhatsApp (3.1–3.2).
5. Gallery with tagging/filtering (2.x), then AI Prompt Library reusing
   the same tag taxonomy (2A.x).
6. Material/vendor accounting (3.3), then full accounting module + ledgers
   (3.4) and financial/yearly reports (3.5).
7. Work-type categorization (4.x).
8. Leads/quotation (4A), scheduling/reminders (4B), document expiry
   tracking (4C).
9. Staff permissions, attendance, payroll (5.x).
10. Dashboards, universal report engine, yearly reports across all
    modules (7.x).
11. Website CMS API (6.x) — can start in parallel once auth (0.x) is ready.
12. Data import/export & backups (7A.4, 8.3).
