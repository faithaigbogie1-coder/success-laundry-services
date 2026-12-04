import { auth } from "@/auth";
import { Role, PaymentStatus, PaymentAttemptStatus } from "@/generated/prisma/client";
import { calculateLineTotalNaira, quantityNeedsWholeNumber } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { measuredQuantitiesSchema } from "@/lib/schemas";

export async function PATCH(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const session = await auth();
  if (!session?.user) return Response.json({ error: "Sign in to record measured quantities." }, { status: 401 });
  if (session.user.role !== Role.ADMIN && session.user.role !== Role.STAFF) return Response.json({ error: "Only staff can set order quantities." }, { status: 403 });
  const { orderId } = await params;
  const parsed = measuredQuantitiesSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a valid measured quantity for every selected service." }, { status: 400 });
  try {
    const result = await prisma.$transaction(async tx => {
      const booking = await tx.booking.findUnique({ where: { orderId }, include: { items: { include: { service: { select: { priceNaira: true, priceUnit: true } } } }, payments: { where: { status: PaymentAttemptStatus.PENDING }, select: { id: true } } } });
      if (!booking) return { error: "Order not found.", status: 404 } as const;
      if (session.user.role === Role.STAFF && booking.assignedStaffId !== session.user.id) return { error: "You can record quantities only for orders assigned to you.", status: 403 } as const;
      if (booking.paymentStatus === PaymentStatus.PAID || booking.paymentStatus === PaymentStatus.REVIEW_REQUIRED) return { error: "This order has a completed payment and its quantities are locked. Contact the administrator if a correction is needed.", status: 409 } as const;
      if (booking.payments.length > 0 || booking.paymentStatus === PaymentStatus.PENDING) return { error: "A Paystack checkout is already open for this order. Finish or cancel it before changing quantities.", status: 409 } as const;
      if (parsed.data.items.length !== booking.items.length || new Set(parsed.data.items.map(item => item.bookingServiceId)).size !== booking.items.length) return { error: "Submit a quantity for every service on this order." , status: 400 } as const;
      const submitted = new Map(parsed.data.items.map(item => [item.bookingServiceId, item.quantity]));
      let totalNaira = 0;
      const updates: Array<{ id: string; quantity: number; priceNaira: number; priceUnit: string; lineTotalNaira: number }> = [];
      for (const item of booking.items) {
        const quantity = submitted.get(item.id);
        const unitPrice = item.priceNaira ?? item.service.priceNaira;
        const unit = item.priceUnit ?? item.service.priceUnit;
        if (quantity === undefined || unitPrice === null || unitPrice < 1) return { error: `Set a price for ${item.serviceName} before calculating this order.`, status: 400 } as const;
        if (quantityNeedsWholeNumber(unit) && !Number.isInteger(quantity)) return { error: `${item.serviceName} is priced ${unit}, so enter a whole number.`, status: 400 } as const;
        const lineTotalNaira = calculateLineTotalNaira(unitPrice, quantity);
        totalNaira += lineTotalNaira;
        updates.push({ id: item.id, quantity, priceNaira: unitPrice, priceUnit: unit, lineTotalNaira });
      }
      if (!Number.isSafeInteger(totalNaira) || totalNaira < 1 || totalNaira > 21_000_000) return { error: "The calculated order total is outside the supported range. Contact the administrator." , status: 400 } as const;
      const changed = await tx.booking.updateMany({ where: { id: booking.id, paymentStatus: { in: [PaymentStatus.NOT_READY, PaymentStatus.UNPAID] }, payments: { none: { status: PaymentAttemptStatus.PENDING } } }, data: { totalNaira, paymentStatus: PaymentStatus.UNPAID } });
      if (changed.count !== 1) return { error: "This order changed in another session. Refresh and try again.", status: 409 } as const;
      for (const item of updates) await tx.bookingService.update({ where: { id: item.id }, data: { quantity: item.quantity, priceNaira: item.priceNaira, priceUnit: item.priceUnit, lineTotalNaira: item.lineTotalNaira } });
      return { totalNaira, status: 200 } as const;
    }, { isolationLevel: "Serializable" });
    if ("error" in result) return Response.json({ error: result.error }, { status: result.status });
    return Response.json({ ok: true, totalNaira: result.totalNaira });
  } catch {
    return Response.json({ error: "Could not save quantities. Refresh the order and try again." }, { status: 503 });
  }
}
