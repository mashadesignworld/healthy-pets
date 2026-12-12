export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Dogs",
    href: "/dogs",
    children: [
      { label: "All Dogs", href: "/dogs", description: "Browse available dogs" },
      { label: "Puppies", href: "/dogs?age=puppy", description: "Young companions" },
      { label: "Adult Dogs", href: "/dogs?age=adult" },
      { label: "Adoption", href: "/dogs?category=adoption", description: "Give a dog a home" },
    ],
  },
  {
    label: "Shop",
    href: "/shop",
    children: [
      { label: "Dog Food", href: "/dog-food", description: "Raw food, treats & more" },
      { label: "Accessories", href: "/shop?category=accessories", description: "Collars, leashes, toys, beds" },
      { label: "Grooming & Hygiene", href: "/shop?category=grooming-hygiene" },
      { label: "Health & Wellness", href: "/shop?category=health-wellness" },
      { label: "New Arrivals", href: "/shop?sort=newest" },
    ],
  },
  {
    label: "Services",
    href: "/grooming",
    children: [
      { label: "Grooming", href: "/grooming", description: "Baths, trims and full grooming" },
      { label: "Training", href: "/training", description: "Puppy to advanced obedience" },
    ],
  },
  { label: "About Us", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const footerNav = {
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "Dogs", href: "/dogs" },
    { label: "Shop", href: "/shop" },
    { label: "Services", href: "/grooming" },
    { label: "About Us", href: "/about" },
    { label: "Blog", href: "/blog" },
  ],
  shop: [
    { label: "Dog Food", href: "/dog-food" },
    { label: "Accessories", href: "/shop?category=accessories" },
    { label: "Grooming & Hygiene", href: "/shop?category=grooming-hygiene" },
    { label: "Health & Wellness", href: "/shop?category=health-wellness" },
  ],
  support: [
    { label: "FAQs", href: "/faqs" },
    { label: "Delivery Info", href: "/delivery" },
    { label: "Contact Us", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
  legal: [
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
};
