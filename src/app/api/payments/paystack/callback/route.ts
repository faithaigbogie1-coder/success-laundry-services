import { recordVerifiedPaystackResult } from "@/lib/paystack";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") ?? url.searchParams.get("trxref");
  let result = "checking";
  if (reference && reference.length <= 100) {
    try {
      const verified = await recordVerifiedPaystackResult(reference);
      result = verified.status === "success" ? "success" : verified.status === "review_required" ? "review" : "failed";
    } catch {
      result = "checking";
    }
  }
  return Response.redirect(new URL(`/account?payment=${result}`, url.origin), 303);
}
