# SAMAP — Credit Approval & Facility Management System

> **Project documentation** — architecture, libraries, business domain, and diagrams.
> Generated for the `Samap` frontend repository (package `jalili-project`, v1.2.0).

---

## 1. Overview

**SAMAP** is a single-page web application (SPA) for a **bank's credit-approval and facility-management workflow**. It is a Persian (RTL, Farsi) enterprise application that digitizes the lifecycle of a corporate/commercial credit request — from creating a loan/credit "approval" (مصوبه), through a multi-stage review and signing workflow ("cartable" / کارتابل), to the generation of official approval letters and reports (directive reports, pre-approval reports, the "1016" report, etc.).

The frontend is a **Vue 3 + TypeScript + Vuetify** application built with **Vite**. It talks to a Spring-style REST backend (`api/v1/...`) and supports several authentication strategies (Keycloak/OIDC being the primary one for production).

### Core business capabilities
| Capability | Persian term | Description |
|---|---|---|
| New credit approval request | درخواست مصوبه جدید | Create a loan/facility/guarantee/LC request for a customer |
| Edit approval | ویرایش مصوبه | Modify an existing approval (multi-step wizard) |
| Cartable (workflow inbox) | کارتابل | Review queue where approvals are routed, referred, signed |
| Reports | گزارش / گزارش عملیات | Cartable reports, flow/operation reports, signer reports |
| Base / master data | اطلاعات پایه | Role management, operation (department) management, base groups |

---

## 2. Technology Stack

### Runtime / Framework
| Library | Version | Purpose |
|---|---|---|
| **Vue** | ^3.5.22 | Core UI framework (Composition API, `<script setup>`) |
| **Vuetify** | ^3.10.5 | Material Design component library (RTL theming) |
| **Vue Router** | 4.3.2 | Client-side routing & route guards |
| **Pinia** | 2.1.7 | State management (stores) |
| **TypeScript** | 5.4.5 | Static typing |
| **Vite** | ^5.4.14 | Build tool / dev server |

### Domain / Feature libraries
| Library | Purpose |
|---|---|
| **axios** ^1.8.2 | HTTP client (with interceptors for auth + 401 handling) |
| **@dsb-norge/vue-keycloak-js** ^3.0.3 / **keycloak-js** | Keycloak/OIDC authentication |
| **vee-validate** 4.12.8 + **yup** 1.4.0 | Form validation |
| **jalaali-js** ^1.2.8 | Gregorian ↔ Jalali (Persian) date conversion |
| **vue3-persian-datetime-picker** ^1.2.2 | Persian (Shamsi) date picker |
| **apexcharts** 3.49.1 + **vue3-apexcharts** | Dashboard charts |
| **vue3-print-nb** 0.1.4 | Printing reports / PDFs |
| **lottie-web** / **vue3-lottie** | Animations (loading states) |
| **vue3-perfect-scrollbar** | Custom scrollbars |
| **@tabler/icons-vue** ^3.33.0 / **@mdi/js** | Icon sets |
| **@vueuse/core** ^13.3.0 | Composition utilities |
| **@amirjalili1374/ui-kit** ^1.6.18 | Internal/private design-system kit (e.g. `AppStepper`) |

### Tooling
ESLint 8.57 + `eslint-plugin-vue`, Prettier 3.2.5, `vue-tsc` (type checking), Sass 1.77, Terser (minification), rimraf (clean).

---

## 3. Architecture

### 3.1 High-level architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                          BROWSER (SPA)                             │
│                                                                    │
│   ┌────────────┐    ┌──────────────┐    ┌─────────────────────┐    │
│   │  Vuetify   │    │  Vue Router  │    │   Pinia Stores      │    │
│   │  UI Layer  │◄──►│  + guards    │◄──►│ (auth, approval,    │    │
│   │ (views/    │    │  (permission)│    │  cartable, base,    │    │
│   │ components)│    │              │    │  permissions, ...)  │    │
│   └─────┬──────┘    └──────────────┘    └──────────┬──────────┘    │
│         │                                          │               │
│         │            ┌─────────────────────────────▼───────────┐   │
│         └───────────►│      Services layer (src/services)       │   │
│                      │  api → { approval, cartable, user, ... } │   │
│                      │       axiosInstance (interceptors)       │   │
│                      └──────────────────┬───────────────────────┘   │
└─────────────────────────────────────────┼──────────────────────────┘
                                          │ HTTPS  Bearer token
                                          ▼
                    ┌─────────────────────────────────────┐
                    │     REST Backend  (api/v1/...)       │
                    │   loan-requests, cartable, credit-   │
                    │   approvals, credit-suggestions,     │
                    │   general, branch, role, ...         │
                    └──────────────────┬──────────────────┘
                                       │
                          ┌────────────▼────────────┐
                          │   Keycloak (realm:      │
                          │   master, client:       │
                          │   FACILITY)             │
                          └─────────────────────────┘
```

### 3.2 Folder structure

```
src/
├── main.ts                  # App bootstrap (auth mode switch, plugin/directive registration)
├── App.vue
├── config/
│   └── envConfig.ts         # Reads VITE_* env vars, normalizes AUTH_MODE
├── plugins/
│   ├── vuetify.ts           # Vuetify theme/RTL config
│   ├── key-clock.ts         # Keycloak setup (realm=master, client=FACILITY)
│   └── mdi-icon.ts
├── router/
│   ├── index.ts             # Router + global beforeEach guard (auth + permissions)
│   ├── MainRoutes.ts        # Authenticated app routes
│   └── AuthRoutes.ts        # Login / register
├── services/
│   ├── api.ts               # Aggregated api object
│   ├── axiosInstance.ts     # Axios instance + request/response interceptors
│   ├── apiService.ts        # Generic CRUD factory + centralized service
│   └── modules/
│       ├── approval.ts      # Loan-request / approval endpoints
│       ├── cartable.ts      # Workflow / credit-approval / suggestion endpoints
│       └── user.ts          # User info, departments
├── stores/                  # Pinia stores
│   ├── auth.ts              # Auth user
│   ├── customerInfo.ts      # Logged-in user info + roles
│   ├── permissions.ts       # Menu/role permission matrix
│   ├── approval.ts          # Approval wizard state (customer, facilities, LC, ...)
│   ├── base.ts              # Base/master data (currencies, collateral, regions)
│   ├── customizer.ts        # Theme/layout/loading UI state
│   └── counter.ts
├── composables/
│   ├── usePermissions.ts    # Role/permission helpers
│   └── useRouteGuard.ts
├── directives/
│   ├── v-permission.ts      # Role-based show/hide directive
│   └── v-digit-limit.ts     # Input digit limiting
├── constants/enums/         # Domain enums (approval type, contract type, repayment...)
├── types/                   # TS models & DTOs (approval, cartable, preApproval, env...)
├── utils/
│   ├── samapAppInitializer.ts  # App init (fetch user info + base data, theme)
│   ├── appInitializer.ts       # Base initializer class
│   ├── date-convertor.ts       # Jalali date helpers
│   ├── number-formatter.ts
│   └── NationalCodeValidator.ts
├── views/                   # Page-level components (routed)
│   ├── approval/            # approval.vue, approval-edit.vue
│   ├── cartable/            # cartable.vue
│   ├── reports/, flowReport/, base/, dashboards/, authentication/
├── components/
│   ├── approval/            # Approval dialogs/viewers
│   ├── common/              # AppStepper, etc.
│   └── sections/            # Large feature sections (approval, cartable, roles, report...)
├── layouts/                 # full (sidebar+header) & blank layouts
└── scss/, assets/           # Styles, fonts (IRANSans), images
```

### 3.3 Architectural patterns

- **Layered separation**: Views/components (presentation) → Pinia stores (state) → Services (API access) → axios (transport).
- **Service module factory**: each `services/modules/*.ts` is a factory `(axiosInstance) => ({ ...endpoints })`, aggregated in `services/api.ts` as `api.approval`, `api.cartable`, `api.user`, `api.person`.
- **Centralized auth handling**: a single axios instance injects `Bearer` token (from `localStorage.authToken`) on every request and reacts to `401` based on `AUTH_MODE`.
- **Permission-driven UI**: routes carry `meta.permission`; the router guard and the sidebar both consult `permissionsStore.hasMenuPermission(...)`, which maps menu keys → required roles and checks against the logged-in user's roles.
- **App initializer pattern**: `SamapAppInitializer extends AppInitializer` orchestrates startup — fetch user info, apply saved theme/customizer, and prime base/master data with caching (`baseDataCache`).
- **Lazy loading**: all routed components use dynamic `import()`; Vite manual chunks split `vendor`, `vuetify`, and `charts`.

---

## 4. Authentication & Authorization

### 4.1 Auth modes
`config/envConfig.ts` normalizes `VITE_AUTH_MODE` into one of: **`keycloak`** (default), **`initializer`**, **`dev`**, **`jwt`**, **`demo`**.

```
main.ts → configureAuthentication(authMode)
   ├── keycloak     → setupKeycloak(app)            (OIDC, PKCE S256, login-required)
   ├── jwt          → handleJwtAuth()               (fetch user info, store in auth store)
   ├── initializer  → handleInitializerAuth()       (AppInitializer flow)
   ├── dev          → handleInitializerAuth() + clear loading
   └── demo         → handleDemoAuth()              (no auth, mock demo user)
```

**Keycloak config** (`plugins/key-clock.ts`): realm `master`, url `http://192.168.251.72:8080`, clientId `FACILITY`, standard flow + PKCE `S256`, `onLoad: login-required`.

### 4.2 axios 401 handling (`axiosInstance.ts`)
On `401`:
- `demo` → pass error through (no redirect)
- `keycloak` / `initializer` → redirect to `back/oauth2/authorization/master`
- `jwt` / `dev` / default → router push to `/auth/login`

### 4.3 Authorization model
- `customerInfo` store holds the user's `roles` and `lotusRoles`.
- `permissions` store defines a **menu-key → required-roles matrix** (e.g. `approval_new → SMP_CREATE_APPROVAL`, `cartable → SMP_VIEW_CARTABLE`).
- Enforced at three layers:
  1. **Router guard** (`router/index.ts`) — blocks navigation, redirects to `/error/403`.
  2. **Sidebar filtering** (`sidebarItem.ts` → `getFilteredSidebarItems()`).
  3. **`v-permission` directive** — element-level show/hide.

> Note: routes currently set `meta.requiresAuth: false`; access control is primarily driven by `meta.permission` + the permission store.

### Roles reference (SMP_* role keys)
`SMP_CREATE_APPROVAL`, `SMP_EDIT_APPROVAL`, `SMP_VIEW_CARTABLE`, `SMP_CARTABLE_OPERATION`, `SMP_CARTABLE_HIST`, `SMP_APPROVAL_HIST`, `SMP_CREATE_FLOW_MNG`, `SMP_BASIC_INFO`, `SMP_REPORT`, `SMP_PRE_APPROVAL_RPT`, `SMP_CARTABLE_RPT`, `SMP_ADD_FILE`, `SMP_DOWNLOAD_1016`, `SMP_REVIEW_EXPERT_RPT`, `SMP_DIRECTIVE_RPT`, `SMP_REGION_PRE_APPROVAL_RPT`, `SMP_CHANGE_SIGNER`, `SMP_REGEN_*` (regenerate reports), `SMP_APPROVAL_SIGNER_RPT`, … (full list in `stores/permissions.ts`).

---

## 5. Routing Map

| Path | Name | Permission | Component |
|---|---|---|---|
| `/` | Dashboard | — | dashboards/default/Dashboard |
| `/approval` | Approval | `approval_new` | views/approval/approval |
| `/approval/:id` | ApprovalDetail | `approval_edit` | views/approval/approval |
| `/approval/edit` | ApprovalEdit | `approval_edit` | views/approval/approval-edit |
| `/cartable` | Cartable | `cartable` | views/cartable/cartable |
| `/cartable/:id/detail` | CartableDetail | `cartable` | sections/cartable/cartableDetail |
| `/report` | Report | `cartableReport` | reports/cartableReport |
| `/preApprovalReport/:id` | preApprovalReport | `preApprovalReport` | sections/cartable/preApprovalReport |
| `/noticeReviewApprovalFlow/:id` | noticeReviewApprovalFlow | `directiveReport` | sections/cartable/noticeReviewApprovalFlow |
| `/regionPreApprovalReport/:id` | regionPreApprovalReport | `regionPreApprovalReport` | sections/cartable/regionPreApprovalReport |
| `/signer/:id` | changeSigner | `changeSigner` | sections/cartable/changeSigner |
| `/loanRequestHistory/:id` | loanRequestHistory | `approval_history` | sections/cartable/loanRequestHistory |
| `/loanRequestHistory/:id/details/:detailId` | loanRequestHistoryDetails | `approval_history` | …/loanRequestHistoryDetails |
| `/flowReport`, `/flowReportDetail/:id` | flowReport(Detail) | — | views/flowReport(Detail) |
| `/base/role-managment` | BaseRoles | `flowManagement` | views/base/roles |
| `/base/department-managment` | BaseDepartment | `flowManagement` | views/base/actionManagement |
| `/base/baseGroup` | baseGroup | `flowManagement` | views/base/baseGroup |
| `/auth/*` | Auth | — | authentication/* |
| `/error/403`, `/:pathMatch(.*)*` | Errors | — | maintenance/error/403, 404 |

---

## 6. Business Domain

### 6.1 Core entities
- **Customer / Guarantor** (مشتری / ضامن) — the applicant and the guarantor(s) of a credit request.
- **Loan Request** (درخواست تسهیلات / مصوبه) — the central aggregate, identified by `loanRequestId` and a `trackingCode`, with a `loanRequestStatus`.
- **Loan Request Detail list** — line items of the request.
- **Facilities** (تسهیلات), **Guarantees** (ضمانتنامه), **Letters of Credit / LC** (اعتبار اسنادی), **Green License** (مجوز سبز).
- **Collateral** (وثیقه), **Deposit** (سپرده), **Consideration** (ملاحظات/وجه‌الضمان).
- **Credit Approval / Credit Suggestion** (مصوبه اعتباری / پیشنهاد اعتباری) — the decision artifacts produced in the cartable workflow.

### 6.2 Domain enums
| Enum | Values |
|---|---|
| **ApprovalType** (نوع مصوبه) | `CASE` (موردی), `MULTI_USE` (استفاده چندباره تا سقف), `ANNUAL_LIMIT` (حد سالانه) |
| **ContractType** (اعتبار اسنادی) | `IMPORT` = 123 (وارداتی), `EXPORT` = 124 (صادراتی) |
| **RepaymentType** (نوع بازپرداخت) | `INSTALLMENT` (تدریجی), `NON_INSTALLMENT` (یکجا) |
| lcProductType, booleanEnum | LC product types, boolean labels |

### 6.3 Approval creation flow (wizard)
The **new/edit approval** page (`views/approval/approval.vue`) is a multi-step `AppStepper` wizard. Key steps map to `components/sections/approval/*`:

```
1. Customer (مشتری)         → customers/  (Facilities, Guarantee, LetterOfCredit, GreenLicense)
2. Guarantor (ضامن)         → guarantor/
3. Draft / details (پیش‌نویس)→ draft/      (Collaterals, Consideration, Deposit, *History)
4. Upload (بارگذاری)         → upload/
5. Summary (خلاصه)          → summary/
6. Preview (پیش‌نمایش)       → preview/
```
On load with an `:id`, `api.approval.getApprovalEdit(id)` hydrates the `approvalStore` (customer info, loan request detail list, etc.).

### 6.4 Cartable (workflow) flow
The **cartable** is the workflow inbox. A loan request is routed through roles/signers and acted upon. Key endpoints (`services/modules/cartable.ts`):

- **Routing / referral**: `getCartable`, `getCartableDetail`, `getValidRoles`, `getValidUser`, `submitReference`.
- **Signing**: `getValidSigner`, `submitSign`, `submitChangeSigner` (change signer), `getSamapRole` / `getLotusRole`.
- **Credit approval reports**: `getCreditApprovalReport`, `saveCreditApproval`, `saveConditions`, `saveApplicantRequest`, `saveLastDecision`, `getCreditApproval`.
- **Credit suggestions**: `getCreditSuggestion`, `submitCreditSuggestion`, `submitCreditSuggestionDescription`.
- **Reports / documents**: `uploadDirectiveReport`, `uploadPreApprovalReport`, `uploadRegionApprovalReport`, `submitExpertReport`, `regenerate1016`, `regenerateCreditApprovals`, `getAttachmentReport`, `saveExpiryDate`.

### 6.5 Approval workflow (state machine, conceptual)

```
        create / edit
            │
            ▼
   ┌──────────────────┐  submitReference   ┌──────────────────┐
   │   Draft request  │ ─────────────────► │  In Cartable     │
   │  (مصوبه/پیش‌نویس)  │                    │  (review queue)  │
   └──────────────────┘                    └────────┬─────────┘
                                                    │
                 ┌──────────────────────────────────┼───────────────────────┐
                 ▼                                   ▼                        ▼
        ┌────────────────┐               ┌────────────────────┐     ┌─────────────────┐
        │  Refer to role │               │  Credit suggestion │     │  Change signer  │
        │  / next user   │               │  / approval report │     │                 │
        └────────┬───────┘               └─────────┬──────────┘     └─────────────────┘
                 │                                  │
                 ▼                                  ▼
          ┌─────────────┐                  ┌────────────────────┐
          │   Sign      │ ───────────────► │  Generate reports  │
          │ (submitSign)│                  │ (1016, directive,  │
          └─────────────┘                  │  region, pre-appr.)│
                                           └────────────────────┘
```

---

## 7. State Management (Pinia stores)

| Store | Responsibility |
|---|---|
| **auth** | Authenticated user object, return URL, login/logout |
| **customerInfo** | Logged-in user profile, branch, `roles` & `lotusRoles`, `hasRole()` getters |
| **permissions** | Menu-key → required-roles matrix; `hasMenuPermission`, `getAvailableMenus` |
| **approval** | Approval wizard aggregate: `customerInfo`, `loanRequestDetailList`, `guarantor`, `facilitiesItems`, `guaranteeItems`, `lcItems`, `greenLicenseItems`, `loanRequestId`, `trackingCode`, `loanRequestStatus` |
| **base** | Master/reference data: currencies, collateral, regions, department levels (cached) |
| **customizer** | Theme (`actTheme`), font theme, layout type (SideBar/NavBar), light/dark mode, loading flag |
| **counter** | Sample/demo store |

---

## 8. Theming & Internationalization

- **RTL Persian UI** with custom fonts (IRANSans, Vazir, Yekan, Iran Sans, Kalameh) — `validFontThemes` in the initializer.
- **16 themes** (8 light + 8 dark): Modern, Purple, SteelTealGreen, Orange, Teal, Silver, Red, NavyGold (+ Dark variants). Default `PurpleTheme`.
- **Layout types**: `SideBar` (default) and `NavBar`.
- User's theme/layout preferences are loaded from `userInfo.customizer` at startup and validated against allow-lists.
- **Dates**: Jalali (Shamsi) calendar throughout via `jalaali-js` + `vue3-persian-datetime-picker`.

---

## 9. Build, Environments & Scripts

### 9.1 Environment modes
Vite modes / env files: **dev**, **prelive**, **live**, **demo**. Env vars are `VITE_*`:
`VITE_PORT`, `VITE_API_BASE_URL`, `VITE_BASE_URL`, `VITE_APP_TITLE`, `VITE_APP_ENV`, `VITE_AUTH_MODE`, `VITE_DEBUG`.

### 9.2 npm scripts
| Script | Action |
|---|---|
| `dev` / `dev:prelive` / `dev:live` / `dev:demo` | Vite dev server per mode |
| `build` / `build:dev` / `:prelive` / `:live` / `:demo` | `vue-tsc` typecheck + `vite build` |
| `build:analyze` | Build + bundle analyzer |
| `preview` / `preview:demo` | Preview built app (ports 5050 / 9090) |
| `typecheck` / `typecheck:watch` | `vue-tsc --noEmit` |
| `lint` / `lint:check` | ESLint (with/without `--fix`) |
| `format` / `format:check` | Prettier |
| `test` | placeholder (no tests configured) |
| `clean` | rimraf `dist` & vite cache |

### 9.3 Vite build config (`vite.config.ts`)
- Plugins: `@vitejs/plugin-vue`, `vite-plugin-vuetify` (auto-import).
- Alias: `@` → `./src`.
- Manual chunks: `vendor` (vue, vue-router, pinia), `vuetify`, `charts` (apexcharts).
- Minifier: **terser**, dropping `console`/`debugger` unless `VITE_DEBUG=true`.
- Dev server: `host: true`, port from `VITE_PORT` (fallback 5050), relaxed COEP/COOP headers.
- `base` is dynamic via `VITE_BASE_URL`.

---

## 10. API Surface (selected endpoints)

**Base URL**: `apiConfig.baseURL` (= `VITE_API_BASE_URL`); all paths under `api/v1/...`. Bearer token from `localStorage.authToken`.

### Approval module (`api.approval`)
`customer-info/pure`, `loan-requests`, `loan-requests/summary-request`, `guarantor/pure`, `general/currencies`, `general/get-contract-type`, `general/get-guarantee-type`, `general/get-facilities`, `general/collateral`, `general` (save), `general/save-doc` (multipart), `general/indirect-obligation`, `general/direct-obligation`, `sap-inquiry`, `inquery/inquiry-cheque`, `deposit-info/*`, `consideration`, `collaterals-info`, `general/product-type`, `1016/base` (PDF/text), `branch`, `branch/regions`, `cartable-report`, `general/more-detail`, `loan-requests/{id}` (delete).

### Cartable module (`api.cartable`)
`cartable`, `cartable/{id}`, `cartable/{id}/get-valid-roles`, `cartable/{id}/valid-signers`, `cartable/{id}/get-valid-users`, `cartable/submit`, `cartable/{id}/signer`, `cartable/sign`, `role/samap`, `role/lotus`, `credit-approvals/*` (report, financial-summary, conditions, applicant-request, last-decision, summary), `credit-suggestions/*`, `cartable/attach-expert-report` (multipart), `1016/upload-report`, `recently-approved/*`, `loan-request-detail/expiry-date`.

---

## 11. Notable Implementation Details / Observations

- **Long timeouts**: default axios timeout is 500 s; several inquiry/obligation endpoints set 40–60 s (external core-banking/SAP inquiries are slow).
- **Base-data caching**: `samapAppInitializer.ts` caches currencies/collateral/regions/department-levels in `baseDataCache` to avoid refetching; loaded sequentially with optional staggering.
- **Defensive permissions**: `hasMenuPermission` returns `true` when user info isn't loaded or the user has no roles — to avoid an empty sidebar during init (worth reviewing for least-privilege).
- **Mixed auth strategies** in one codebase (Keycloak/JWT/initializer/dev/demo) make the app portable across deployments and demos.
- **Minor issues spotted**: a stray space in an endpoint string in `services/modules/approval.ts` (`'api/v1/credit-suggestions /add-Credit-Approval-Description'`) — the canonical version (no space) exists in `cartable.ts`. `test.vue` and a `counter` store appear to be scaffolding.

---

## 12. Quick Start

```bash
# install
npm install

# run (choose a mode / env)
npm run dev          # default dev mode
npm run dev:demo     # no-auth demo mode, exposed on the network

# quality
npm run typecheck
npm run lint

# production-style build & preview
npm run build:live
npm run preview
```

Required env (per mode file, e.g. `.env.dev`):
```
VITE_PORT=5050
VITE_API_BASE_URL=<backend base url>
VITE_BASE_URL=/
VITE_APP_TITLE=SAMAP
VITE_APP_ENV=dev
VITE_AUTH_MODE=keycloak   # keycloak | jwt | initializer | dev | demo
VITE_DEBUG=false
```

---

*This document was generated from a static read of the repository source. Backend behavior, exact DTO shapes, and the full workflow state machine should be confirmed against the API/backend team.*
