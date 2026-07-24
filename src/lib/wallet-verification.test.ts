import { Keypair } from "@solana/web3.js";
import nacl from "tweetnacl";
import { describe, expect, it } from "vitest";
import { createWalletChallenge, verifyWalletChallenge } from "@/lib/wallet-verification";

describe("wallet ownership verification", () => {
  it("accepts a valid detached signature once", () => {
    const wallet = Keypair.generate();
    const challenge = createWalletChallenge(wallet.publicKey.toBase58());
    const signature = nacl.sign.detached(new TextEncoder().encode(challenge.message), wallet.secretKey);
    expect(verifyWalletChallenge(wallet.publicKey.toBase58(), challenge.message, Buffer.from(signature).toString("base64"))).toBe(wallet.publicKey.toBase58());
    expect(() => verifyWalletChallenge(wallet.publicKey.toBase58(), challenge.message, Buffer.from(signature).toString("base64"))).toThrow();
  });
});
