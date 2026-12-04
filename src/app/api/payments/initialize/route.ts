import { auth } from "@/auth";
import { OrderStatus, PaymentAttemptStatus, PaymentStatus, Role } from "@/generated/prisma/client";
import { initializePaystackPayment, makePaymentReference } from "@/lib/paystack";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!rateLimit(request, "payment-init", 5)) return Response.json({ error: "Too many payment attempts. Please wait and try again." }, { status: 429 });
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Sign in to pay for this order." }, { status: 401 });
  if (session.user.role !== Role.CUSTOMER) return Response.json({ error: "Only the customer can pay for this order." }, { status: 403 });
  try {
    const body = await request.json() as { orderId?: unknown };
    const orderId = body.orderId;
    if (typeof orderId !== "string" || orderId.length > 40) return Response.json({ error: "Enter a valid order." }, { status: 400 });
    const created = await prisma.$transaction(async tx => {
      const booking = await tx.booking.findFirst({ where: { orderId, customerId: session.user.id }, include: { items: { select: { quantity: true, lineTotalNaira: true } }, payments: { where: { status: PaymentAttemptStatus.PENDING }, orderBy: { createdAt: "desc" }, take: 1 } } });
      if (!booking) return { error: "Order not found.", status: 404 } as const;
      if (booking.status === OrderStatus.REJECTED || booking.status === OrderStatus.CANCELLED) return { error: "This order can no longer be paid." , status: 409 } as const;
      if (booking.paymentStatus === PaymentStatus.PAID) return { error: "This order is already paid.", status: 409 } as const;
      if (booking.paymentStatus === PaymentStatus.REVIEW_REQUIRED) return { error: "This payment needs an administrator to review it before another payment can be made.", status: 409 } as const;
      if (!booking.totalNaira || booking.items.length === 0 || booking.items.some(item => item.quantity === null || item.lineTotalNaira === null)) return { error: "Your laundry team must record the measured quantities before you can pay." , status: 409 } as const;
      if (booking.payments[0]) return { reference: booking.payments[0].reference, checkoutUrl: booking.payments[0].checkoutUrl, amountKobo: booking.payments[0].amountKobo, id: booking.payments[0].id, pending: true } as const;
      const reference = makePaymentReference();
      const amountKobo = booking.totalNaira * 100;
      const attempt = await tx.paymentAttempt.create({ data: { bookingId: booking.id, reference, amountKobo } });
      const changed = await tx.booking.updateMany({ where: { id: booking.id, paymentStatus: PaymentStatus.UNPAID }, data: { paymentStatus: PaymentStatus.PENDING } });
      if (changed.count !== 1) throw new Error("The order payment state changed. Refresh and try again.");
      return { reference, checkoutUrl: null, amountKobo, id: attempt.id, bookingId: booking.id, email: booking.email, orderId: booking.orderId, pending: false } as const;
    }, { isolationLevel: "Serializable" });
    if ("error" in created) return Response.json({ error: created.error }, { status: created.status });
    if ("pending" in created && created.pending) return created.checkoutUrl ? Response.json({ checkoutUrl: created.checkoutUrl }) : Response.json({ error: "Checkout is being prepared. Please try again in a moment." }, { status: 409 });
    const origin = process.env.APP_URL?.replace(/\/$/, "") || new URL(request.url).origin;
    try {
      const checkoutUrl = await initializePaystackPayment({ email: created.email, amountKobo: created.amountKobo, reference: created.reference, callbackUrl: `${origin}/api/payments/paystack/callback`, bookingOrderId: created.orderId });
      await prisma.paymentAttempt.update({ where: { id: created.id }, data: { checkoutUrl } });
      return Response.json({ checkoutUrl });
    } catch (error) {
      await prisma.$transaction(async tx => {
        await tx.paymentAttempt.updateMany({ where: { id: created.id, status: PaymentAttemptStatus.PENDING }, data: { status: PaymentAttemptStatus.FAILED } });
        await tx.booking.updateMany({ where: { id: created.bookingId, paymentStatus: PaymentStatus.PENDING }, data: { paymentStatus: PaymentStatus.UNPAID } });
      });
      const message = error instanceof Error ? error.message : "Paystack could not start checkout.";
      return Response.json({ error: message }, { status: 503 });
    }
  } catch {
    return Response.json({ error: "Could not start checkout. Refresh your account and try again." }, { status: 503 });
  }
}
