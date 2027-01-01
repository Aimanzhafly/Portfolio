export const videoCategories = [
  { id: "automotive-films", label: "Automotive Films", description: "Cinematic automotive films, car culture and motion." },
  { id: "creative-campaigns", label: "Creative Campaigns", description: "Brand films, fashion, beauty and creative promotional work." },
  { id: "event-films", label: "Event Films", description: "Event coverage, highlights and stories from live experiences." },
  { id: "social-content", label: "Social Content", description: "Short-form films and content made for social media." },
] as const;

export type VideoCategory = (typeof videoCategories)[number]["id"];
