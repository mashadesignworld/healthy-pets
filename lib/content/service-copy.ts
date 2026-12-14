/**
 * Editable page copy for the Grooming and Training pages.
 * Review these sentences so they describe how Healthy Pets really works.
 */
import type { Faq } from "@/components/shared/FaqList";

export const groomingIntro =
  "Keep your dog clean, comfortable and looking their best. Choose a package below and message us on WhatsApp to check prices and available appointment dates.";

export const groomingFaqs: Faq[] = [
  { q: "How do I book a grooming appointment?", a: "Tap the WhatsApp button on the service you want. We reply with available dates and the price, and confirm your booking with you there. There is no online payment." },
  { q: "How much does grooming cost?", a: "Prices depend on the service, your dog’s size and coat. Message us and we will quote you before you commit." },
  { q: "What should I tell you when I enquire?", a: "Your dog’s breed, size and coat type, any skin or behaviour concerns, and the day you prefer. It helps us give an accurate quote." },
  { q: "Can I ask about a service that is not listed?", a: "Yes. Message us on WhatsApp and we will tell you if we can help." },
];

export const trainingIntro =
  "From puppy basics to advanced obedience. Pick a programme and message us on WhatsApp for the available packages and pricing.";

export const trainingBenefits = [
  "A calmer, more confident dog",
  "Safer walks and better recall",
  "Fewer unwanted behaviours at home",
  "A stronger bond between you and your dog",
];

export const trainingMethod = [
  { title: "Understand your dog", text: "We start by learning about your dog’s age, temperament and what you want to achieve." },
  { title: "Train step by step", text: "Skills are built gradually, with short, clear exercises your dog can succeed at." },
  { title: "Practise with you", text: "You learn the techniques too, so the progress carries on at home." },
];

export const trainingFaqs: Faq[] = [
  { q: "How do I enrol my dog?", a: "Tap the WhatsApp button on a programme. We share the available packages, pricing and start dates, and confirm everything with you there." },
  { q: "What age can my dog start training?", a: "Puppy Foundation Training is designed for young dogs. Message us with your dog’s age and we will recommend the right programme." },
  { q: "Do I need to be there?", a: "Training works best when the owner is involved. Ask us how sessions are arranged for the programme you choose." },
  { q: "How much does training cost?", a: "It depends on the programme and package. Message us for current prices." },
];
