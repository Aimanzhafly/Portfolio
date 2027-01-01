export type CoverSlotDefinition = { id: string; project: string; group: string; destination: string; ratio: string; size: string; mobileRatio?: string };

// One independently uploadable cover for each image position on the site.
export const coverSlots = [
  {
    "id": "home-hero-01",
    "project": "Home Carousel Photo 01",
    "group": "Home",
    "destination": "Full-screen homepage photo 01",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "home-hero-02",
    "project": "Home Carousel Photo 02",
    "group": "Home",
    "destination": "Full-screen homepage photo 02",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "home-hero-03",
    "project": "Home Carousel Photo 03",
    "group": "Home",
    "destination": "Full-screen homepage photo 03",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "home-work-transition",
    "project": "Home Work Transition",
    "group": "Home",
    "destination": "Scrolling MY PAST WORK transition background",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "home-photography-card",
    "project": "Home Photography Card",
    "group": "Home",
    "destination": "Photography discipline card",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "home-videography-card",
    "project": "Home Videography Card",
    "group": "Home",
    "destination": "Videography discipline card",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "home-film-crew-card",
    "project": "Home Film Crew Card",
    "group": "Home",
    "destination": "Film Crew discipline card",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "home-about-portrait",
    "project": "Home About Portrait",
    "group": "Home",
    "destination": "BEHIND THE FRAME portrait",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "home-contact-image",
    "project": "Home Contact Image",
    "group": "Home",
    "destination": "LET'S CREATE image",
    "ratio": "1.18:1",
    "size": "1416 × 1200 px",
    "mobileRatio": "4:3"
  },
  {
    "id": "work-hero",
    "project": "Work Recent Project Cover",
    "group": "Work — Photography and featured",
    "destination": "RECENT PROJECT full-screen cover",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "work-motor-maniac-card",
    "project": "Work Motor Maniac Photography Card",
    "group": "Work — Photography and featured",
    "destination": "Work page photography carousel (landscape card)",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-uwb-card",
    "project": "Work UWB Photography Card",
    "group": "Work — Photography and featured",
    "destination": "Work page photography carousel (landscape card)",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-automotive-films-card",
    "project": "Work Automotive Films Cover",
    "group": "Work — Videography",
    "destination": "Videography category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-creative-campaigns-card",
    "project": "Work Creative Campaigns Cover",
    "group": "Work — Videography",
    "destination": "Videography category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-event-films-card",
    "project": "Work Event Films Cover",
    "group": "Work — Videography",
    "destination": "Videography category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-social-content-card",
    "project": "Work Social Content Cover",
    "group": "Work — Videography",
    "destination": "Videography category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-camera-department-card",
    "project": "Work Film Crew Camera Department Cover",
    "group": "Work — Film Crew",
    "destination": "Film crew category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-lighting-card",
    "project": "Work Film Crew Lighting Cover",
    "group": "Work — Film Crew",
    "destination": "Film crew category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "work-grip-card",
    "project": "Work Film Crew Grip Cover",
    "group": "Work — Film Crew",
    "destination": "Film crew category card",
    "ratio": "4:3",
    "size": "1600 × 1200 px"
  },
  {
    "id": "photography-motor-maniac-card",
    "project": "Photography Motor Maniac Listing Cover",
    "group": "Photography — Projects",
    "destination": "Photography archive portrait card",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "photography-motor-maniac-hero",
    "project": "Photography Motor Maniac Project Cover",
    "group": "Photography — Projects",
    "destination": "Full-screen cover inside the project gallery",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "photography-uwb-card",
    "project": "Photography UWB Listing Cover",
    "group": "Photography — Projects",
    "destination": "Photography archive portrait card",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "photography-uwb-hero",
    "project": "Photography UWB Project Cover",
    "group": "Photography — Projects",
    "destination": "Full-screen cover inside the project gallery",
    "ratio": "16:9",
    "size": "1920 × 1080 px",
    "mobileRatio": "9:16"
  },
  {
    "id": "about-portrait",
    "project": "About Page Portrait",
    "group": "About",
    "destination": "Dedicated About page portrait",
    "ratio": "4:5",
    "size": "1200 × 1500 px"
  },
  {
    "id": "contact-image",
    "project": "Contact Page Image",
    "group": "Contact",
    "destination": "Dedicated Contact page image",
    "ratio": "1.18:1",
    "size": "1416 × 1200 px",
    "mobileRatio": "4:3"
  },
  {
    "id": "video-nurr-models-iam-poster",
    "project": "Nurrmotors Models IAM 2026 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Event Films · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-retro-havoc-poster",
    "project": "Retro Havoc 2026 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Automotive Films · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-nurr-model-poster",
    "project": "Nurrmotors Model Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Social Content · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-motor-maniac-poster",
    "project": "Motor Maniac 2026 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Automotive Films · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-nurr-merch-01-poster",
    "project": "Nurrmotors Merchandise Teaser 01 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Creative Campaigns · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-nurr-merch-02-poster",
    "project": "Nurrmotors Merchandise Teaser 02 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Creative Campaigns · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-uwb-teaser-poster",
    "project": "UWB Promo Teaser Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Creative Campaigns · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-uwb-video-02-poster",
    "project": "UWB Promo Video 02 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Creative Campaigns · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  },
  {
    "id": "video-uwb-video-03-poster",
    "project": "UWB Promo Video 03 Video Thumbnail",
    "group": "Videography — Video thumbnails",
    "destination": "Creative Campaigns · video preview before playback",
    "ratio": "16:9",
    "size": "1920 × 1080 px"
  }
] as const satisfies readonly CoverSlotDefinition[];

export type CoverSlotId = (typeof coverSlots)[number]["id"];
