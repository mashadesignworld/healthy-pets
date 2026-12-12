import { siteConfig } from "@/lib/config/site";

/** Strip everything except digits so "+254 700-000 000" becomes "254700000000". */
export function normaliseWhatsAppNumber(raw: string): string {
  return raw.replace(/\D/g, "");
}

/** Build a wa.me link with a correctly encoded prefilled message. */
export function buildWhatsAppUrl(message?: string, number: string = siteConfig.whatsapp.number): string {
  const base = `https://wa.me/${normaliseWhatsAppNumber(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

const greet = () => `Hello ${siteConfig.name},`;

export const messages = {
  general: () => `${greet()} I would like to make an enquiry. Kindly assist.`,

  product: (productName: string) =>
    `${greet()} I am interested in the ${productName}. Kindly share more information about availability and delivery.`,

  dog: (description: string) =>
    `${greet()} I am interested in the ${description} listed on your website. Kindly share more information about the dog and the purchase process.`,

  grooming: (serviceName?: string) =>
    serviceName
      ? `${greet()} I would like to enquire about your ${serviceName} grooming service and available appointment dates.`
      : `${greet()} I would like to enquire about your dog grooming services and available appointment dates.`,

  training: (programmeName?: string) =>
    programmeName
      ? `${greet()} I am interested in your ${programmeName} programme. Kindly share the available packages and pricing.`
      : `${greet()} I am interested in your dog training programmes. Kindly share the available packages and pricing.`,

  /** For the enquiry list: several products in a single message. */
  enquiryList: (items: { name: string; quantity: number }[]) =>
    `${greet()} I am interested in the following items:\n` +
    items.map((i, n) => `${n + 1}. ${i.name} (x${i.quantity})`).join("\n") +
    `\nKindly share availability and delivery information.`,
};
