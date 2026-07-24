# ServeTrace

Restaurant compliance controls that turn temperature readings, corrective actions, labor-safe schedules, and inventory movement into enforceable operating decisions and tamper-evident proof.

## Run locally

```bash
npm install
npm run dev
```

Open `/` for the public site, `/app` for the management console, and `/kitchen` for the live service board.

The management console includes a real Groq operations agent and wallet verification flow. The agent chooses only bounded server tools, while food-safety and labor decisions remain deterministic. Phantom and Solflare users can sign a one-time ownership challenge; ServeTrace verifies the detached signature, reads the wallet on Solana devnet, and anchors the resulting evidence digest.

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
- The `/api/agent` route uses Groq JSON mode to select one governed operations tool and returns the model/request receipt with deterministic results.
- `SOLANA_SECRET_KEY` accepts a JSON byte array and anchors only the latest SHA-256 evidence digest to Solana devnet.
- Wallet verification never requests a transfer. The connected wallet signs a nonce-bound message, and the server verifies that signature before creating an evidence event.
- Supabase environment variables are reserved for the production data adapter.

Never commit real keys. Copy `.env.example` to `.env.local` and keep secrets local.

See `docs/PRODUCT_STRATEGY.md` and `docs/WORKFLOW_ACCEPTANCE.md` for the product thesis and complete MVP test sequence.
