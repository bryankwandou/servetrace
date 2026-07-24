import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import { appendAuditEvent, getState } from "@/lib/demo-store";

function decodeSecret(secret: string) {
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(secret) as number[]));
}

export async function POST() {
  const latest = getState().auditEvents[0];
  if (!latest) return Response.json({ error: "Create an audit event before anchoring proof" }, { status: 409 });
  if (!process.env.SOLANA_SECRET_KEY) {
    return Response.json({ mode: "prepared", digest: latest.hash, message: "Evidence hash is ready. Add SOLANA_SECRET_KEY to submit the memo on devnet." });
  }
  try {
    const signer = decodeSecret(process.env.SOLANA_SECRET_KEY);
    const connection = new Connection(process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com", "confirmed");
    const memoProgram = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
    const transaction = new Transaction().add(new TransactionInstruction({ keys: [{ pubkey: signer.publicKey, isSigner: true, isWritable: false }], programId: memoProgram, data: Buffer.from(`ServeTrace:${latest.hash}`) }));
    const signature = await connection.sendTransaction(transaction, [signer]);
    await connection.confirmTransaction(signature, "confirmed");
    appendAuditEvent("proof", `Audit digest ${latest.hash.slice(0, 12)} anchored to Solana devnet.`, "System", signature);
    return Response.json({ mode: "anchored", signature, explorerUrl: `https://explorer.solana.com/tx/${signature}?cluster=devnet` });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to anchor proof" }, { status: 502 });
  }
}
