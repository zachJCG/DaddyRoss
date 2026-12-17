/**
 * All site copy in one place. Brand facts (colors, values, donor circles, links,
 * disclaimer) come from /brand/brand.json — edit the kit, not this file, for those.
 *
 * Search for "TODO(ross):" to find copy that still needs Ross's own words.
 * Never invent policy positions, endorsements, dates or biography facts.
 */
import brand from "../brand/brand.json";

export type DonorCircle = { amount: number; name: string; note?: string };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const site = {
  brand,
  name: brand.name,
  candidate: brand.candidate,
  city: brand.city,
  state: brand.state,
  values: brand.values as [string, string, string],
  valuesLine: brand.values.join(" · "),
  donateUrl: brand.links.donate,
  disclaimer: brand.disclaimer,
  disclaimerConfirmed: brand.disclaimerConfirmed,
  donorCircles: brand.donorCircles as DonorCircle[],

  title: "Ross Widenor for Mayor of Munroe Falls",
  description: `Ross Widenor for Mayor of Munroe Falls, Ohio. ${brand.values.join(", ").replace(/, ([^,]*)$/, " and $1")}.`,

  /** Stated as his current role only. */
  currentRole: "Munroe Falls City Council, Ward 1",

  nav: [
    { href: "/about", label: "About" },
    { href: "/values", label: "Values" },
    { href: "/news", label: "Newsletter" },
    { href: "/get-involved", label: "Get Involved" },
  ],

  why: {
    heading: "Why I'm running",
    body: "TODO(ross): A short paragraph, in Ross's own words, on why he's running for mayor.",
  },

  /** One entry per value, in brand order. */
  valueDetails: {
    Equality: {
      summary: "TODO(ross): One or two sentences on what equality means for Munroe Falls.",
      points: [] as string[],
    },
    Transparency: {
      summary: "TODO(ross): One or two sentences on what transparency means for Munroe Falls.",
      points: [] as string[],
    },
    Sustainability: {
      summary: "TODO(ross): One or two sentences on what sustainability means for Munroe Falls.",
      points: [] as string[],
    },
  } as Record<string, { summary: string; points: string[] }>,

  /** Photos live in brand/photos/ and are served at /brand/photos/. */
  photos: {
    headshot: { src: "/brand/photos/headshot.jpg", w: 960, h: 957, alt: "Ross Widenor" },
    councilDesk: {
      src: "/brand/photos/council-desk.jpg",
      w: 1066,
      h: 1600,
      alt: "Ross Widenor at his seat in Munroe Falls City Council chambers",
    },
    community: {
      src: "/brand/photos/council-community-energy.jpg",
      w: 1600,
      h: 984,
      alt: "Ross Widenor, seated at the council dais, holding a sign reading “We support community energy” with residents standing behind him",
      caption: "Ross with residents supporting community energy at a Munroe Falls City Council meeting.",
    },
    casual: { src: "/brand/photos/portrait-casual.jpg", w: 960, h: 958, alt: "Ross Widenor" },
  },

  /** "Out in the community" gallery on the home page. Captions describe only what's in the photo. */
  gallery: [
    {
      src: "/brand/photos/community-your-vote.jpg",
      w: 1600,
      h: 723,
      alt: "A group of volunteers on the grass in front of a large rainbow-framed sign reading “Your Vote, Your Voice”",
      caption: "Your vote, your voice.",
    },
    {
      src: "/brand/photos/community-local-219.jpg",
      w: 1600,
      h: 1200,
      alt: "Ross Widenor, wearing a council member name tag, taking a selfie with a guest at a Plumbers & Pipefitters Local 219 event",
      caption: "At a Plumbers & Pipefitters Local 219 event.",
    },
    {
      src: "/brand/photos/community-rooftop.jpg",
      w: 1600,
      h: 1600,
      alt: "Ross Widenor smiling in a selfie with a friend on a sunny rooftop patio",
      caption: "Out in the community.",
    },
  ],

  /**
   * Experience, oldest first. From Ross's discovery call and his Dec 30, 2025
   * newsletter. Don't add anything that isn't in one of those.
   */
  experience: [
    {
      when: "Before public service",
      role: "Engineering & project management",
      points: ["Built a critical-thinking and strategic-planning skill set in engineering and project-management roles in the private sector."],
    },
    {
      when: "Park Board",
      role: "Munroe Falls Park Board",
      points: [
        "Helped get the city's veterans memorial rehabilitated.",
        "Got involved in city operations — the path that led to Council.",
      ],
    },
    {
      when: "2022 – today",
      role: "City Council, Ward 1",
      points: [
        "Council President in 2024; started a strategic plan framework to shift the city toward forward-thinking, long-term planning.",
        "Partnered with Power a Clean Future Ohio to set the city's emissions target — 40% by 2035 vs. 2021 — passed in 2023.",
        "Passed an ordinance with more detailed bid-award criteria for city contract work, with the Central Midwest Carpenters Union.",
        "Re-elected to a second term starting January 2026.",
      ],
    },
  ],

  about: {
    bio: "TODO(ross): Bio in Ross's own words — background, family, how long in Munroe Falls.",
    teaser:
      "Ross serves on Munroe Falls City Council for Ward 1. He came to city government through the Park Board, bringing an engineering and project-management background to long-term planning for the city.",
    /**
     * From Ross's own newsletter (Across from Ross, Dec 30, 2025). Every line here
     * is stated in that post — keep it that way.
     */
    record: [
      "Got involved in city operations through the Park Board, where he helped get the veterans memorial rehabilitated.",
      "Joined City Council in 2022.",
      "Partnered with Power a Clean Future Ohio to set the city's emissions reduction target — 40% by 2035 vs. 2021 — which passed in 2023.",
      "Served as Council President in 2024 and started work on a strategic plan framework for the city.",
      "Worked with the Central Midwest Carpenters Union in 2024 to pass an ordinance with more detailed bid-award criteria for city contract work.",
      "Began a second term on Council in January 2026.",
    ],
    recordSource: {
      title: "Across from Ross — December 30th 2025",
      subtitle: "A year (and term) in review",
      url: "https://rossmunroefalls.substack.com/p/across-from-ross-december-30th-2025",
      date: "2025-12-30",
    },
    quote: "Our future is bright!",
    contact: "TODO(ross): Campaign email address for questions.",
  },

  newsletter: {
    name: "Across from Ross",
    url: "https://rossmunroefalls.substack.com",
    feed: "https://rossmunroefalls.substack.com/feed",
    subscribe: "https://rossmunroefalls.substack.com/subscribe",
    blurb:
      "Ross writes a regular newsletter from City Council: monthly “Across from Ross” letters and a “Round-Up” after every council meeting.",
    /** Shown if the Substack feed can't be reached at build time. */
    pinned: [
      {
        title: "Across from Ross — December 30th 2025",
        url: "https://rossmunroefalls.substack.com/p/across-from-ross-december-30th-2025",
        date: "2025-12-30T00:00:00.000Z",
        summary: "A year (and term) in review",
        series: "Across from Ross",
      },
    ],
  },

  donate: {
    pitch:
      "Every gift pays for yard signs, door hangers and getting the word out across Munroe Falls. Pick a donor circle, or give any amount.",
    finePrint: [
      "Contributions are processed securely by ActBlue.",
      "Contributions to Elect Ross Widenor are not tax deductible for federal income tax purposes.",
      "TODO(ross): Confirm any Ohio-required contribution notices with the campaign treasurer.",
    ],
  },

  getInvolved: {
    intro:
      "Put up a yard sign, knock a few doors, or host neighbors for a conversation with Ross. Tell us how you'd like to help.",
  },

  /** Election date — leave null until confirmed. */
  electionDate: null as string | null,
};

export function donateLink(c?: DonorCircle) {
  if (!c) return site.donateUrl;
  const u = new URL(site.donateUrl);
  u.searchParams.set("amount", String(c.amount));
  u.searchParams.set("refcode", `site-${slug(c.name)}`);
  return u.toString();
}

export const isTodo = (s: string) => s.startsWith("TODO(ross):");
