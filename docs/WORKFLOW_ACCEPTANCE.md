# MVP workflow acceptance

1. Log an out-of-range reading for Main walk-in, such as 46°F.
2. Confirm both dependent menu items immediately show BLOCKED in `/app` and `/kitchen`.
3. Attempt an in-range reading without a corrective action note and confirm the server rejects it.
4. Add a real corrective note and submit 38°F; confirm exactly those items return to AVAILABLE.
5. Generate a schedule and publish it; confirm the safe draft succeeds.
6. Run “Test publish guardrail”; confirm the direct API path rejects the minor-hours violation.
7. Record inventory usage until the threshold is crossed; confirm a reorder alert appears.
8. Open Evidence and confirm each action is appended with a linked digest.
9. Anchor the latest digest; without a signer it must return prepared mode, and with `SOLANA_SECRET_KEY` it must return a confirmed devnet transaction.
10. Open AI Agent, run a full audit, and confirm the response contains a real Groq model receipt, selected bounded tool, deterministic facts, and evidence hash.
11. Connect Phantom or Solflare, sign the one-time challenge, and confirm the UI reports the real devnet balance plus a confirmed devnet anchor transaction.
