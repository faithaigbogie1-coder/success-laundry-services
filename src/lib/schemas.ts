import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().min(7).max(24),
  password: z.string().min(10).max(72),
});

export const bookingSchema = z.object({
  serviceIds: z.array(z.string().min(1).max(80)).min(1).max(8),
  phone: z.string().trim().min(7).max(24),
  email: z.email().trim().toLowerCase(),
  pickupAddress: z.string().trim().min(8).max(300),
  pickupDate: z.iso.date().refine((date) => date >= new Date().toLocaleDateString("en-CA"), "Choose today or a future date."),
  pickupTime: z.string().regex(/^(0[8-9]|1[0-8]):(00|30)$/),
  notes: z.string().trim().max(500).optional().default(""),
});

export const statusSchema = z.object({
  status: z.enum(["BOOKING_CONFIRMED", "PICKUP_SCHEDULED", "LAUNDRY_RECEIVED", "WASHING_IN_PROGRESS", "DRYING_IN_PROGRESS", "IRONING_AND_PACKAGING", "READY_FOR_DELIVERY", "OUT_FOR_DELIVERY", "DELIVERED", "REJECTED", "CANCELLED"]),
  note: z.string().trim().max(300).optional(),
  staffId: z.string().max(80).nullable().optional(),
});

export const measuredQuantitiesSchema = z.object({
  items: z.array(z.object({ bookingServiceId: z.string().min(1).max(80), quantity: z.number().positive().max(10000).multipleOf(0.001) })).min(1).max(8),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(400),
  priceNaira: z.number().int().positive().nullable(),
  priceUnit: z.string().trim().min(2).max(40),
  active: z.boolean().default(true),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  content: z.string().trim().min(10).max(600),
  publicConsent: z.literal(true),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().max(24).optional(),
  message: z.string().trim().min(10).max(2000),
});

export const staffSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().min(7).max(24),
  password: z.string().min(12).max(72),
});
