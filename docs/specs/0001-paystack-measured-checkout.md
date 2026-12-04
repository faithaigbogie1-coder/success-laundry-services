# 0001 · Paystack measured checkout

**Status**: Assumed
**Date**: 2026-12-03
**Authorized by**: project owner, during the implementation conversation

## Owed decision

How to handle a price or quantity change after Paystack has successfully charged a customer, including refunds or extra charges.

## Assumption built on

Use Paystack hosted checkout in NGN. Staff or an admin records each booking service's measured quantity after pickup. The server calculates each line as the saved unit price multiplied by quantity, rounds each line to the nearest NGN, and sums the lines. Customers pay the calculated total from their account page. Only server verified Paystack success marks a booking paid. Keep payment attempts as durable rows so callbacks and webhooks can be idempotent. Do not allow staff to change measured quantities after a payment attempt begins or after payment succeeds. A failed or abandoned attempt can be retried after verification marks it failed.

## Code area

`prisma/schema.prisma`, `prisma/migrations/`, `src/app/api/payments/`, `src/app/api/bookings/`, `src/app/account/`, `src/app/admin/`, `src/app/staff/`, `src/components/`, `src/lib/`, `.env.example`, and `README.md`.

## Requirements

- Staff and admins can record measured kg, item counts, or a quantity of one for per order/per trip services on an order they are allowed to manage.
- The server calculates and stores the order total using the booking's saved service prices and units.
- The customer can see the measured service quantities and calculated NGN total in their account and start a Paystack hosted checkout.
- Only a verified successful payment for the expected reference, amount, and currency marks the booking paid.
- Paystack callbacks and signed webhooks are safe to replay.
- Payment secrets stay on the server and are documented as environment variables.

## Ratify

This decision was recorded by /develop, not deliberated. Run `/architect Paystack measured checkout` to deliberate and ratify it. Until then it stays flagged as an owed decision; it does not block marking the feature `done`.
