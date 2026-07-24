import { getState } from "@/lib/demo-store";

export async function GET() {
  return Response.json(getState(), { headers: { "Cache-Control": "no-store" } });
}
