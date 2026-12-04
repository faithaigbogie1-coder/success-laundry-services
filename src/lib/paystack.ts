import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { PaymentAttemptStatus, PaymentStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const PAYSTACK_API = "https://api.paystack.co";

export function paystackSecret() {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("Paystack is not configured. Add PAYSTACK_SECRET_KEY to the server environment.");
  return secret;
}

export function makePaymentReference() {
  return `SLS-${Date.now()}-${randomBytes(8).toString("hex")}`;
}

export async function initializePaystackPayment(input: { email: string; amountKobo: number; reference: string; callbackUrl: string; bookingOrderId: string }) {
  const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${paystackSecret()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: input.email, amount: input.amountKobo, currency: "NGN", reference: input.reference, callback_url: input.callbackUrl, metadata: { order_id: input.bookingOrderId } }),
    cache: "no-store",
  });
  const result = await response.json() as { status?: boolean; message?: string; data?: { authorization_url?: string } };
  if (!response.ok || !result.status || !result.data?.authorization_url) throw new Error(result.message ?? "Paystack could not start checkout.");
  return result.data.authorization_url;
}

type VerifiedTransaction = { status: "success" | "failed" | "abandoned" | "ongoing" | "pending" | string; amount: number; currency: string; id: number | string; reference: string };

export async function verifyPaystackPayment(reference: string) {
  const response = await fetch(`${PAYSTACK_API}/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${paystackSecret()}` }, cache: "no-store" });
  const result = await response.json() as { status?: boolean; message?: string; data?: VerifiedTransaction };
  if (!response.ok || !result.status || !result.data) throw new Error(result.message ?? "Paystack could not verify this payment.");
  return result.data;
}

export function verifyPaystackWebhook(rawBody: string, headers: Headers) {
  const currentSeconds = Math.floor(Date.now() / 1000);
  const signedHeader = headers.get("paystack-signature");
  const signingSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  if (signedHeader && signingSecret) {
    const fields = signedHeader.split(",").map(part => part.trim());
    const timestampText = fields.find(part => part.startsWith("t="))?.slice(2);
    const timestamp = Number(timestampText);
    if (!timestampText || !Number.isFinite(timestamp) || Math.abs(currentSeconds - timestamp) > 300) return false;
    const expected = createHmac("sha512", signingSecret).update(`${timestampText}.${rawBody}`).digest();
    return fields.filter(part => part.startsWith("v1=")).some(part => {
      const provided = part.slice(3).split(":").at(-1) ?? "";
      if (!/^[a-f0-9]{128}$/i.test(provided)) return false;
      const actual = Buffer.from(provided, "hex");
      return actual.length === expected.length && timingSafeEqual(actual, expected);
    });
  }
  const legacy = headers.get("x-paystack-signature");
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!legacy || !secret) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest();
  if (!/^[a-f0-9]{128}$/i.test(legacy)) return false;
  const actual = Buffer.from(legacy, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function recordVerifiedPaystackResult(reference: string) {
  const attempt = await prisma.paymentAttempt.findUnique({ where: { reference }, include: { booking: { select: { id: true, totalNaira: true, paymentStatus: true } } } });
  if (!attempt) throw new Error("Unknown Paystack payment reference.");
  const transaction = await verifyPaystackPayment(reference);
  if (transaction.reference !== reference) throw new Error("Paystack returned a different payment reference.");
  if (transaction.status !== "success") {
    if (["failed", "abandoned"].includes(transaction.status) && attempt.status === PaymentAttemptStatus.PENDING) {
      await prisma.$transaction(async tx => {
        await tx.paymentAttempt.updateMany({ where: { id: attempt.id, status: PaymentAttemptStatus.PENDING }, data: { status: PaymentAttemptStatus.FAILED } });
        const otherPending = await tx.paymentAttempt.count({ where: { bookingId: attempt.bookingId, status: PaymentAttemptStatus.PENDING, id: { not: attempt.id } } });
        if (otherPending === 0 && attempt.booking.paymentStatus === PaymentStatus.PENDING) await tx.booking.updateMany({ where: { id: attempt.bookingId, paymentStatus: PaymentStatus.PENDING }, data: { paymentStatus: PaymentStatus.UNPAID } });
      });
    }
    return { paid: false, status: transaction.status };
  }
  const amountMatches = transaction.amount === attempt.amountKobo && transaction.amount === (attempt.booking.totalNaira ?? -1) * 100 && transaction.currency === "NGN";
  const transactionId = String(transaction.id);
  await prisma.$transaction(async tx => {
    const existing = await tx.paymentAttempt.findUnique({ where: { id: attempt.id }, select: { status: true, paystackTransactionId: true } });
    if (existing?.status === PaymentAttemptStatus.SUCCESS && existing.paystackTransactionId === transactionId) return;
    await tx.paymentAttempt.update({ where: { id: attempt.id }, data: { status: PaymentAttemptStatus.SUCCESS, paystackTransactionId: transactionId, paidAt: new Date() } });
    const priorSuccessful = await tx.paymentAttempt.count({ where: { bookingId: attempt.bookingId, status: PaymentAttemptStatus.SUCCESS, id: { not: attempt.id } } });
    if (!amountMatches || priorSuccessful > 0 || attempt.booking.paymentStatus === PaymentStatus.PAID) {
      await tx.booking.update({ where: { id: attempt.bookingId }, data: { paymentStatus: PaymentStatus.REVIEW_REQUIRED } });
    } else {
      await tx.booking.update({ where: { id: attempt.bookingId }, data: { paymentStatus: PaymentStatus.PAID } });
    }
  });
  const updated = await prisma.booking.findUnique({ where: { id: attempt.bookingId }, select: { paymentStatus: true } });
  const paid = updated?.paymentStatus === PaymentStatus.PAID;
  return { paid, status: paid ? "success" : "review_required" };
}
