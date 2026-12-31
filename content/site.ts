/**
 * All site copy in one place. Brand facts (colors, values, donor circles, links,
 * disclaimer) come from /brand/brand.json — edit the kit, not this file, for those.
 *
 * Search for "TODO(ross):" to find copy that still needs Ross's own words.
 * Never invent policy positions, endorsements, dates or biography facts.
 *
 * Sources:
 * - Ross's website input (Dec 2026): Why I'm running, the three value paragraphs,
 *   Park Board and Council edits, photos, captions and contact email.
 * - City bio, used on /about: https://munroefalls.com/201/Ross-Widenor
 * - Ross's newsletter, Dec 30, 2025: the record on /about.
 */
import brand from "../brand/brand.json";

export type DonorCircle = { amount: number; name: string; note?: string };
export type Photo = { src: string; w: number; h: number; alt: string; caption?: string; position?: string };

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
  email: "electrosswidenor@gmail.com",

  title: "Ross Widenor for Mayor of Munroe Falls",
  description: `Ross Widenor for Mayor of Munroe Falls, Ohio. ${brand.values.join(", ").replace(/, ([^,]*)$/, " and $1")}.`,

  /** His current roles, per the City of Munroe Falls council page. */
  currentRole: "Council President and Ward 1 Council Member",
  currentBody: "Munroe Falls City Council",

  nav: [
    { href: "/about", label: "About" },
    { href: "/values", label: "Values" },
    { href: "/get-involved", label: "Get involved" },
  ],

  /** In Ross's words. Shown as a large opening line, then the rest. */
  why: {
    heading: "Why I’m running",
    lead: "I first got involved with city government after hearing the community call for two things: younger, fresher leadership and analytical, data-driven decision-making.",
    body: "Through 4 years on the Parks and Rec Board and 5 years on Council, I’ve worked to implement ways to run City business more efficiently, set our sights on the long term, and strengthen our ways of getting input from residents. Now, I’m looking to continue using my future-focused mindset and operational excellence skills on the administration side, leading the City to its bright future!",
  },

  /** One entry per value, in brand order. In Ross's words; shown on the home page and /values. */
  valueDetails: {
    Equality: {
      /** The phrase the highlighter swipes. Must match the text exactly. */
      mark: "a great place to live for everyone",
      text: "It’s important to me to make sure Munroe Falls is a great place to live for everyone, regardless of their background. That’s why I’ve worked to implement community feedback tools that get statistically backed input from residents beyond the loudest few voices. And in a state where the legislature has made it a priority to alienate specific groups of Ohioans, I’ve championed legislation to make it clear that Munroe Falls is welcoming to all.",
    },
    Transparency: {
      mark: "direct to your inbox the same night",
      text: "For years, I’ve kept a commitment to sharing with you what went on in our Council meetings, available direct to your inbox the same night. Democracy depends on an informed public, so I make it a priority to let you know what we’re discussing, along with the context and reasons in the background.",
      link: { label: "Get the council recaps", href: "https://rossmunroefalls.substack.com/subscribe" },
    },
    Sustainability: {
      mark: "making the right decisions today",
      text: "My definition of Sustainability is making the right decisions today to make sure you’re still thriving tomorrow. With energy prices projected to continue shooting upward, I’m working to put the right tools into place to protect the City from risks in the energy market, protecting us from future costs while making sure we can continue to deliver top-tier safety and operational services.",
    },
  } as Record<string, { text: string; mark?: string; link?: { label: string; href: string } }>,

  /**
   * One-line versions of each value for the home page, condensed from Ross's own
   * paragraphs above (no new claims). The full text stays on /values.
   */
  valueLines: {
    Equality: "A great place to live for everyone, whatever their background.",
    Transparency: "Keeping you informed on what City Council decides, and why.",
    Sustainability: "Smart decisions today so we thrive tomorrow.",
  } as Record<string, string>,

  /** Home page proof points. Each one is from Ross's own copy or his Dec 30, 2025 newsletter. */
  proof: [
    { stat: "9 yrs", label: "Serving Munroe Falls on Park Board and Council" },
    { stat: "2024", label: "Became Council President" },
    { stat: "40%", label: "Emissions-cut goal for 2035, passed in 2023" },
  ],

  /** Short hero line, from Ross's "Why I'm running". */
  promise: "Fresh, driven leadership for Munroe Falls.",

  /** Photos live in brand/photos/ and are served at /brand/photos/. */
  photos: {
    headshot: { src: "/brand/photos/headshot.jpg", w: 960, h: 957, alt: "Ross Widenor", position: "50% 30%" },
    councilDesk: {
      src: "/brand/photos/council-desk.jpg",
      w: 1066,
      h: 1600,
      alt: "Ross Widenor at his seat in Munroe Falls City Council chambers",
      position: "50% 100%",
    },
    /** Ross asked for this one in place of the community energy group photo. */
    bulldogs: {
      src: "/brand/photos/community-smf-bulldogs.jpg",
      w: 1600,
      h: 1200,
      alt: "Ross Widenor, far right, standing with five people in a gym under a Stow-Munroe Falls Bulldogs sign",
      /** Ross is at the far right; keep him in frame when cropped to portrait. */
      position: "100% 40%",
    },
    /**
     * Cropped from the community energy photo so it's just Ross (his request).
     * v2: his nameplate had slid halfway out of its holder; retouched so it sits straight.
     */
    energy: {
      src: "/brand/photos/ross-community-energy-v2.jpg",
      w: 398,
      h: 497,
      alt: "Ross Widenor at his council seat, smiling and holding a sign that reads “We support community energy”",
    },
    casual: { src: "/brand/photos/portrait-casual.jpg", w: 960, h: 958, alt: "Ross Widenor" },
  } satisfies Record<string, Photo>,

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
      src: "/brand/photos/community-veterans-day.jpg",
      w: 1423,
      h: 1600,
      alt: "Ross Widenor taking a selfie on a residential street, holding a bundle of small American flags",
      caption: "Getting the neighborhood ready for Veterans Day.",
      position: "50% 30%",
    },
  ] as Photo[],

  /**
   * Experience, oldest first. From Ross's discovery call, his Dec 30, 2025
   * newsletter and his website input. Don't add anything that isn't in one of those.
   */
  experience: [
    {
      when: "Before public service",
      role: "Engineering & project management",
      points: ["Built a critical-thinking and strategic-planning skill set in engineering and project-management roles in the private sector."],
    },
    {
      when: "Four years",
      role: "Munroe Falls Park Board",
      points: [
        "Helped get the city’s veterans memorial rehabilitated.",
        "Came to love working with the City to bring programming to residents, getting them closer to nature and one another.",
        "Served as Chair of the Board for three years.",
      ],
    },
    {
      when: "2022 – today",
      role: "City Council, Ward 1",
      points: [
        "Council President since 2024; started a strategic plan framework to shift the city toward forward-thinking, long-term planning.",
        "Partnered with Power a Clean Future Ohio to set the city’s emissions target — 40% by 2035 vs. 2021 — passed in 2023.",
        "Passed an ordinance with more detailed bid-award criteria for city contract work, with the Central Midwest Carpenters Union.",
        "Re-elected to a second term starting January 2026.",
      ],
    },
  ],

  about: {
    /** The phrase the highlighter swipes in the first paragraph. Must match it exactly. */
    bioMark: "their forever home in Munroe Falls",
    /** From the City of Munroe Falls council page, as Ross asked. */
    bio: [
      "Ross grew up in a small town in southwest PA, and studied chemical engineering at Case Western Reserve University, where he met his husband, Anthony. After completing his master’s degree, he began his career at Bridgestone Americas in Akron, where he interned as an undergrad. He and Anthony rented an apartment in Stow for a few years until they bought their forever home in Munroe Falls in 2017.",
      "Upon moving to the city, he was appointed to the Park Board, which replaced his previous role as the Stow representative on the board of Akron Metro. He served as chair for three years, and led the memorial brick sale fundraiser for the Veteran’s Memorial maintenance and improvement project.",
      "After 12 years at Bridgestone, supporting teams in Materials Science, Open Innovation, Strategic Planning, and Sustainability, Ross departed from corporate life and now works as an independent consultant.",
      "In his free time, you’ll find Ross at the gym, playing video games, strolling a trail through a park with Anthony, or playing board games with friends. He is also involved with his church, Christ Episcopal in Kent, where he sings in the choir and is a lector and Eucharistic minister. He believes that, having been given so much in life, he has a duty to work to make life better for others, and strives to work with the rest of City Council to do just that!",
    ],
    teaser:
      "Ross is Council President and represents Ward 1 on Munroe Falls City Council. He came to city government through the Park Board, bringing an engineering and project-management background to long-term planning for the city.",
    /**
     * From Ross's own newsletter (Across from Ross, Dec 30, 2025), with his
     * edits. Keep every line traceable to one of those.
     */
    record: [
      "Got involved in city operations through the Park Board, where he helped get the veterans memorial rehabilitated.",
      "Joined City Council in 2022.",
      "Partnered with Power a Clean Future Ohio to set the city’s emissions reduction target — 40% by 2035 vs. 2021 — which passed in 2023.",
      "Serving as Council President since 2024; started work on a strategic plan framework for the city.",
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
  },

  /** Campaign email list (Mailchimp). Separate from the Substack newsletter below. */
  emailListUrl: "https://eepurl.com/c0AjQMLjWW",

  newsletter: {
    name: "Across from Ross",
    url: "https://rossmunroefalls.substack.com",
    feed: "https://rossmunroefalls.substack.com/feed",
    subscribe: "https://rossmunroefalls.substack.com/subscribe",
    subscribeLabel: "Get City Council Updates",
    blurb:
      "Ross writes a regular newsletter from City Council: monthly “Across from Ross” letters and a “Round-Up” after every council meeting.",
    /** Shown if the Substack feed can't be reached at build time. */
    pinned: [
      {
        title: "Across from Ross — December 30th 2025",
        url: "https://rossmunroefalls.substack.com/p/across-from-ross-december-30th-2025",
        date: "2025-12-30T17:00:00.000Z",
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
    /** Big line under the title. The marks are the phrases the highlighter swipes, in order, and must match it exactly. */
    hook: "We’ll win this one yard, one door and one neighbor at a time.",
    hookMarks: ["one yard", "one door", "one neighbor"],
    intro: "Put up a sign, knock a few doors or invite the neighbors over to meet Ross. Pick one, or go all in.",
    actions: [
      { type: "volunteer", title: "Volunteer", text: "Knock doors, drop literature, or help at events." },
      { type: "yard-sign", title: "Get a yard sign", text: "Show your support with a sign for any address in Munroe Falls." },
      { type: "host", title: "Host a meet-and-greet", text: "Invite your neighbors over for a conversation with Ross." },
    ],
  },

  /** Year in the footer copyright line. Set to the election year, not the current year. */
  copyrightYear: 2027,

  /** Election date, shown under ROSS in the hero (e.g. "Nov. 2, 2027"). Leave null until confirmed. */
  electionDate: "November 2" as string | null,
};

export function donateLink(c?: DonorCircle) {
  if (!c) return site.donateUrl;
  const u = new URL(site.donateUrl);
  u.searchParams.set("amount", String(c.amount));
  u.searchParams.set("refcode", `site-${slug(c.name)}`);
  return u.toString();
}

export const isTodo = (s: string) => s.startsWith("TODO(ross):");

/** TODO(ross) placeholders show on previews and locally, never on the production site. */
export const showTodos = process.env.VERCEL_ENV !== "production";
