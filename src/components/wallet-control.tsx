"use client";

import { motion } from "motion/react";
import { useState } from "react";

type WalletProvider = {
  publicKey?: { toString(): string };
  connect(): Promise<{ publicKey: { toString(): string } }>;
  signMessage(message: Uint8Array, encoding?: string): Promise<Uint8Array | { signature: Uint8Array }>;
};

declare global { interface Window { solana?: WalletProvider; solflare?: WalletProvider; } }

function signatureToBase64(signature: Uint8Array) {
  let binary = "";
  for (const byte of signature) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function WalletControl({ compact = false, onVerified }: { compact?: boolean; onVerified?: () => void }) {
  const [status, setStatus] = useState<"idle" | "connecting" | "verified" | "error">("idle");
  const [message, setMessage] = useState("Connect a Solana wallet to prove ownership.");
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState<number | null>(null);
  const [explorerUrl, setExplorerUrl] = useState("");

  async function connectAndVerify() {
    setStatus("connecting");
    setMessage("Waiting for wallet approval…");
    try {
      const provider = window.solana ?? window.solflare;
      if (!provider) throw new Error("No compatible Solana wallet was detected. Install Phantom or Solflare and refresh.");
      const connection = await provider.connect();
      const publicKey = connection.publicKey.toString();
      const challengeResponse = await fetch("/api/wallet/challenge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address: publicKey }) });
      const challenge = await challengeResponse.json();
      if (!challengeResponse.ok) throw new Error(challenge.error ?? "Unable to create wallet challenge");
      const signed = await provider.signMessage(new TextEncoder().encode(challenge.message), "utf8");
      const signature = signed instanceof Uint8Array ? signed : signed.signature;
      const verifyResponse = await fetch("/api/wallet/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address: publicKey, message: challenge.message, challengeToken: challenge.challengeToken, signature: signatureToBase64(signature) }) });
      const verification = await verifyResponse.json();
      if (!verifyResponse.ok) throw new Error(verification.error ?? "Wallet verification failed");
      setStatus("verified");
      setAddress(publicKey);
      setBalance(verification.devnetBalanceSol);
      setExplorerUrl(verification.anchor.explorerUrl ?? "");
      setMessage(verification.anchor.mode === "anchored" ? "Ownership verified and anchored to Solana devnet." : "Ownership verified; evidence digest prepared.");
      onVerified?.();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Wallet verification failed");
    }
  }

  if (compact) return <button className={`wallet-pill ${status}`} onClick={connectAndVerify} disabled={status === "connecting"}><span className="wallet-dot"/>{status === "verified" ? `${address.slice(0, 4)}…${address.slice(-4)}` : status === "connecting" ? "Verify wallet…" : "Connect wallet"}</button>;

  return <motion.div className={`wallet-card ${status}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
    <div className="card-head"><div><span className="eyebrow">Wallet identity</span><h2>{status === "verified" ? "Verified operator wallet" : "Prove wallet ownership"}</h2></div><span className={`status ${status === "verified" ? "safe" : status === "error" ? "blocked" : "due"}`}>{status}</span></div>
    <p className="body-copy">{message}</p>
    {address && <div className="wallet-proof"><span>Address</span><code>{address}</code><span>Devnet balance</span><strong>{balance?.toFixed(4)} SOL</strong>{explorerUrl && <a href={explorerUrl} target="_blank" rel="noreferrer">View anchored proof →</a>}</div>}
    <button className="button" onClick={connectAndVerify} disabled={status === "connecting"}>{status === "connecting" ? "Waiting for signature" : status === "verified" ? "Verify again" : "Connect and sign challenge"}</button>
    <small className="wallet-note">The signature proves control of the wallet. No transaction or token transfer is requested from the connected wallet.</small>
  </motion.div>;
}
