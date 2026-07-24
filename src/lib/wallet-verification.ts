import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";

function challengeSecret() {
  const secret = process.env.WALLET_CHALLENGE_SECRET ?? process.env.SOLANA_SECRET_KEY ?? process.env.GROQ_API_KEY;
  if (!secret) throw new Error("Wallet challenge signing secret is not configured");
  return secret;
}

function signChallenge(address: string, message: string) {
  return createHmac("sha256", challengeSecret()).update(`${address}\n${message}`).digest("base64url");
}

export function createWalletChallenge(address: string) {
  const publicKey = new PublicKey(address).toBase58();
  const nonce = randomBytes(16).toString("hex");
  const issuedAt = new Date().toISOString();
  const message = ["ServeTrace wallet verification", "Network: Solana Devnet", `Address: ${publicKey}`, `Nonce: ${nonce}`, `Issued at: ${issuedAt}`, "Purpose: prove wallet ownership for compliance evidence signing."].join("\n");
  return { address: publicKey, message, challengeToken: signChallenge(publicKey, message), expiresAt: new Date(Date.now() + 5 * 60_000).toISOString() };
}

export function verifyWalletChallenge(address: string, message: string, signatureBase64: string, challengeToken: string) {
  const publicKey = new PublicKey(address);
  const expectedToken = Buffer.from(signChallenge(publicKey.toBase58(), message));
  const suppliedToken = Buffer.from(challengeToken);
  if (expectedToken.length !== suppliedToken.length || !timingSafeEqual(expectedToken, suppliedToken)) throw new Error("Wallet challenge token is invalid");
  const issuedAt = message.split("\n").find((line) => line.startsWith("Issued at: "))?.slice("Issued at: ".length);
  if (!issuedAt || Date.now() - new Date(issuedAt).getTime() > 5 * 60_000) throw new Error("Wallet challenge expired");
  const valid = nacl.sign.detached.verify(new TextEncoder().encode(message), Buffer.from(signatureBase64, "base64"), publicKey.toBytes());
  if (!valid) throw new Error("Wallet signature is invalid");
  return publicKey.toBase58();
}
