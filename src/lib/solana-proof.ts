import { Connection, Keypair, PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";

function decodeSecret(secret: string) {
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(secret) as number[]));
}

export async function anchorDigest(digest: string, label = "ServeTrace") {
  if (!process.env.SOLANA_SECRET_KEY) return { mode: "prepared" as const, digest };
  const signer = decodeSecret(process.env.SOLANA_SECRET_KEY);
  const connection = new Connection(process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com", "confirmed");
  const memoProgram = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
  const transaction = new Transaction().add(new TransactionInstruction({
    keys: [{ pubkey: signer.publicKey, isSigner: true, isWritable: false }],
    programId: memoProgram,
    data: Buffer.from(`${label}:${digest}`),
  }));
  const signature = await connection.sendTransaction(transaction, [signer]);
  await connection.confirmTransaction(signature, "confirmed");
  return { mode: "anchored" as const, digest, signature, explorerUrl: `https://explorer.solana.com/tx/${signature}?cluster=devnet` };
}
