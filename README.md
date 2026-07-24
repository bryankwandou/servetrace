# ServeTrace

Restaurant compliance controls that turn temperature readings, corrective actions, labor-safe schedules, and inventory movement into enforceable operating decisions and tamper-evident proof.

## Run locally

```bash
npm install
npm run dev
```

Open `/` for the public site, `/app` for the management console, and `/kitchen` for the live service board.

## Verification

```bash
npm run lint
npm run type-check
npm test
npm run build
```

The default adapter is an in-memory operational demo so every workflow runs without external credentials. `supabase/migrations/001_servetrace_core.sql` contains the production schema, RLS, append-only restrictions, and atomic temperature enforcement function.

## Integrations

- `GROQ_API_KEY` adds a grounded schedule rationale. Deterministic validation remains authoritative.
- `SOLANA_SECRET_KEY` accepts a JSON byte array and anchors only the latest SHA-256 evidence digest to Solana devnet.
- Supabase environment variables are reserved for the production data adapter.

Never commit real keys. Copy `.env.example` to `.env.local` and keep secrets local.

See `docs/PRODUCT_STRATEGY.md` and `docs/WORKFLOW_ACCEPTANCE.md` for the product thesis and complete MVP test sequence.
