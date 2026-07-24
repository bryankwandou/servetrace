import { Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { appendAuditEvent } from "@/lib/demo-store";
import { anchorDigest } from "@/lib/solana-proof";
import { verifyWalletChallenge } from "@/lib/wallet-verification";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const address = verifyWalletChallenge(String(body.address ?? ""), String(body.message ?? ""), String(body.signature ?? ""), String(body.challengeToken ?? ""));
    const connection = new Connection(process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com", "confirmed");
    const lamports = await connection.getBalance(new (await import("@solana/web3.js")).PublicKey(address));
    const event = appendAuditEvent("proof", `Wallet ${address.slice(0, 6)}…${address.slice(-6)} ownership verified by signed challenge.`, address);
    const anchor = await anchorDigest(event.hash, "ServeTraceWalletProof");
    if (anchor.mode === "anchored") appendAuditEvent("proof", `Wallet verification anchored to Solana devnet.`, "System", anchor.signature);
    return Response.json({ verified: true, address, devnetBalanceSol: lamports / LAMPORTS_PER_SOL, evidenceHash: event.hash, anchor });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Wallet verification failed" }, { status: 401 });
  }
}
