import { randomBytes } from "node:crypto";
import type { OrderStatus } from "@/generated/prisma/client";

export const orderStages: OrderStatus[] = [
  "BOOKING_CONFIRMED",
  "PICKUP_SCHEDULED",
  "LAUNDRY_RECEIVED",
  "WASHING_IN_PROGRESS",
  "DRYING_IN_PROGRESS",
  "IRONING_AND_PACKAGING",
  "READY_FOR_DELIVERY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Awaiting confirmation",
  BOOKING_CONFIRMED: "Booking confirmed",
  PICKUP_SCHEDULED: "Pickup scheduled",
  LAUNDRY_RECEIVED: "Laundry received",
  WASHING_IN_PROGRESS: "Washing in progress",
  DRYING_IN_PROGRESS: "Drying in progress",
  IRONING_AND_PACKAGING: "Ironing and packaging",
  READY_FOR_DELIVERY: "Ready for delivery",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  REJECTED: "Booking declined",
  CANCELLED: "Booking cancelled",
};

const transitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["BOOKING_CONFIRMED", "REJECTED", "CANCELLED"],
  BOOKING_CONFIRMED: ["PICKUP_SCHEDULED", "CANCELLED"],
  PICKUP_SCHEDULED: ["LAUNDRY_RECEIVED", "CANCELLED"],
  LAUNDRY_RECEIVED: ["WASHING_IN_PROGRESS"],
  WASHING_IN_PROGRESS: ["DRYING_IN_PROGRESS"],
  DRYING_IN_PROGRESS: ["IRONING_AND_PACKAGING"],
  IRONING_AND_PACKAGING: ["READY_FOR_DELIVERY"],
  READY_FOR_DELIVERY: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [], REJECTED: [], CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus) {
  return transitions[from].includes(to);
}

export function nextStatuses(from: OrderStatus) {
  return transitions[from];
}

export function makeOrderId() {
  return `SLS-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
}
