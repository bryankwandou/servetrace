import { randomBytes } from "node:crypto";
import { PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";

type Challenge = { message: string; expiresAt: number };
declare global { var serveTraceWalletChallenges: Map<string, Challenge> | undefined; }

function challenges() {
  global.serveTraceWalletChallenges ??= new Map<string, Challenge>();
  return global.serveTraceWalletChallenges;
}

export function createWalletChallenge(address: string) {
  const publicKey = new PublicKey(address).toBase58();
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = new Date().toISOString();
  const message = ["ServeTrace wallet verification", "Network: Solana Devnet", `Address: ${publicKey}`, `Nonce: ${nonce}`, `Issued at: ${issuedAt}`, "Purpose: prove wallet ownership for compliance evidence signing."].join("\n");
  challenges().set(publicKey, { message, expiresAt: Date.now() + 5 * 60_000 });
  return { address: publicKey, message, expiresAt: new Date(Date.now() + 5 * 60_000).toISOString() };
}

export function verifyWalletChallenge(address: string, message: string, signatureBase64: string) {
  const publicKey = new PublicKey(address);
  const stored = challenges().get(publicKey.toBase58());
  if (!stored || stored.expiresAt < Date.now()) throw new Error("Wallet challenge expired or was not issued");
  if (stored.message !== message) throw new Error("Wallet challenge does not match");
  const valid = nacl.sign.detached.verify(new TextEncoder().encode(message), Buffer.from(signatureBase64, "base64"), publicKey.toBytes());
  if (!valid) throw new Error("Wallet signature is invalid");
  challenges().delete(publicKey.toBase58());
  return publicKey.toBase58();
}
