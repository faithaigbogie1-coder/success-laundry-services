import { recordVerifiedPaystackResult, verifyPaystackWebhook } from "@/lib/paystack";

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!verifyPaystackWebhook(rawBody, request.headers)) return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  try {
    const event = JSON.parse(rawBody) as { event?: string; data?: { reference?: string } };
    if (event.event === "charge.success" && event.data?.reference) await recordVerifiedPaystackResult(event.data.reference);
    return Response.json({ received: true });
  } catch {
    return Response.json({ error: "Could not process the verified webhook." }, { status: 503 });
  }
}
