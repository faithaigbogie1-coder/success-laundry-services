import { starterServices, type PublicService } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/money";
import { ReviewStatus } from "@/generated/prisma/client";

export async function getPublicServices(): Promise<PublicService[]> {
  try {
    const services = await prisma.service.findMany({ where: { active: true }, orderBy: { name: "asc" } });
    if (services.length) return services;
  } catch {
    // Public pages stay useful before a local database has been configured.
  }
  return starterServices.map((service) => ({ ...service, id: service.slug, priceNaira: null, active: true }));
}

export { formatNaira };

export async function getApprovedReviews() {
  try {
    return await prisma.review.findMany({ where: { status: ReviewStatus.APPROVED, publicConsent: true }, orderBy: { createdAt: "desc" }, take: 3, select: { id: true, rating: true, content: true } });
  } catch {
    return [];
  }
}
