# Affiliate Dashboard

React and Vite staff dashboard for managing affiliates, commissions, and payouts.

Startup order: start MongoDB first, then `affiliate-backend`, then run `affiliate-dashboard` and/or `affiliate-mobile`. This dashboard must be run against `affiliate-backend`; it has no direct database connection.

## Prerequisites

- Node.js 20+ recommended.
- npm.
- `affiliate-backend` running and reachable.

## Install And Run

```bash
npm install
cp .env.example .env
npm run dev
```

Vite will print the local dashboard URL, usually `http://localhost:5173`.

## Environment Variables

- `VITE_API_BASE_URL`: Base URL for `affiliate-backend`, for example `http://localhost:4000`.

## Pages And Backend Routes

Auth:

- Login page uses `POST /auth/login`.
- The dashboard expects a staff user token. Protected pages send the JWT as a Bearer token.

Affiliates:

- `GET /admin/affiliates`: list affiliate users and referral details.

Commissions:

- `GET /admin/commissions?status=`: list commissions with optional status filter.
- `PATCH /admin/commissions/:id`: approve or reject pending commissions.

Payouts:

- `GET /admin/affiliates`: populate affiliate selection.
- `GET /admin/commissions?status=approved`: choose approved commissions for payout creation.
- `GET /admin/payouts`: list payouts.
- `POST /admin/payouts`: create a payout.
- `PATCH /admin/payouts/:id/paid`: mark payout as paid.
- `GET /admin/payouts/:id/export.csv`: download CSV for manual payout processing.

## V1 Scope And Tradeoffs

Included:

- Staff login and protected dashboard pages.
- Affiliate list.
- Commission filtering and approve/reject workflow.
- Payout creation from approved commissions.
- Mark-paid flow and CSV export for manual finance processing.

Deliberately excluded:

- Real payment gateway integration. Payouts are mocked as CSV export plus manual mark-paid.
- Separate finance and affiliate-ops roles. A single `staff` role covers both responsibilities.
- Advanced reporting, charts, audit logs, and bulk operations.
- Fraud detection or click deduplication UI.

## Next Steps

- Integrate a real payout gateway and payout status webhooks.
- Split staff into affiliate-ops and finance roles.
- Add audit logs for commission and payout actions.
- Add richer analytics, CSV imports/exports, and bulk workflows.
- Add notification workflows for approvals and payouts.
