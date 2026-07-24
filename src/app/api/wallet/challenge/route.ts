import { createWalletChallenge } from "@/lib/wallet-verification";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return Response.json(createWalletChallenge(String(body.address ?? "")));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Invalid wallet address" }, { status: 400 });
  }
}
