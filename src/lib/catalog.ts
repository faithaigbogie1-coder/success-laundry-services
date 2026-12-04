export const starterServices = [
  { name: "Washing & drying", slug: "washing-drying", description: "Everyday laundry washed with care, dried thoroughly and ready to wear.", priceUnit: "per kg" },
  { name: "Wash & fold", slug: "wash-fold", description: "A simple, thoughtful wash and fold service for your weekly wardrobe.", priceUnit: "per kg" },
  { name: "Ironing & pressing", slug: "ironing-pressing", description: "Crisp pressing and careful finishing for a polished look.", priceUnit: "per item" },
  { name: "Dry cleaning", slug: "dry-cleaning", description: "Specialist care for suits, occasion wear and delicate fabrics.", priceUnit: "per item" },
  { name: "Duvets & bedsheets", slug: "duvets-bedsheets", description: "Freshen up your bedding with a deep, gentle clean.", priceUnit: "per item" },
  { name: "Curtain cleaning", slug: "curtain-cleaning", description: "Careful cleaning that brings a fresh feel back to your home.", priceUnit: "per item" },
  { name: "Household laundry", slug: "household-laundry", description: "Reliable laundry care for the whole household, all in one booking.", priceUnit: "per order" },
  { name: "Pickup & delivery", slug: "pickup-delivery", description: "Convenient collection and delivery, arranged around your day.", priceUnit: "per trip" },
];

export type PublicService = (typeof starterServices)[number] & { id: string; priceNaira: number | null; active: boolean };
