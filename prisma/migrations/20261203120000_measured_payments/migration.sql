CREATE TYPE "PaymentStatus" AS ENUM ('NOT_READY', 'UNPAID', 'PENDING', 'PAID', 'REVIEW_REQUIRED');

CREATE TYPE "PaymentAttemptStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED');

ALTER TABLE "Booking"
  ADD COLUMN "totalNaira" INTEGER,
  ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'NOT_READY';

ALTER TABLE "BookingService"
  ADD COLUMN "priceUnit" TEXT,
  ADD COLUMN "quantity" DECIMAL(10,3),
  ADD COLUMN "lineTotalNaira" INTEGER;

CREATE TABLE "PaymentAttempt" (
  "id" TEXT NOT NULL,
  "bookingId" TEXT NOT NULL,
  "reference" TEXT NOT NULL,
  "amountKobo" INTEGER NOT NULL,
  "status" "PaymentAttemptStatus" NOT NULL DEFAULT 'PENDING',
  "paystackTransactionId" TEXT,
  "checkoutUrl" TEXT,
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaymentAttempt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PaymentAttempt_reference_key" ON "PaymentAttempt"("reference");
CREATE UNIQUE INDEX "PaymentAttempt_paystackTransactionId_key" ON "PaymentAttempt"("paystackTransactionId");
CREATE INDEX "PaymentAttempt_bookingId_status_createdAt_idx" ON "PaymentAttempt"("bookingId", "status", "createdAt");

ALTER TABLE "PaymentAttempt"
  ADD CONSTRAINT "PaymentAttempt_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
