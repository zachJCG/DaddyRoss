/**
 * All campaign copy lives here. Edit this file to change wording on the site.
 * Colors, type and links come from the brand kit (content/brand.json).
 */
import brand from "./brand.json";

export const site = {
  name: brand.name, // "Ross Widenor for Mayor"
  candidate: brand.candidate,
  city: brand.city,
  state: brand.state,
  donateUrl: brand.links.donate,
  disclaimer: brand.disclaimer,
  values: brand.values as [string, string, string],
  donorCircles: brand.donorCircles as { amount: number; name: string; note?: string }[],

  description:
    "Ross Widenor is running for Mayor of Munroe Falls, Ohio — for a city hall built on equality, transparency and sustainability.",

  hero: {
    lead: "A city hall that works for every neighbor in Munroe Falls.",
  },

  // DRAFT copy — replace with Ross's own words before launch.
  valueDetails: {
    Equality:
      "Every neighbor gets the same respect, the same access and the same voice — no matter who they are or which street they live on.",
    Transparency:
      "Open meetings, plain-language budgets and decisions made in daylight. You should always know what your city is doing and why.",
    Sustainability:
      "Care for the Cuyahoga, our parks and our roads so Munroe Falls is just as good a place to live for the next generation.",
  } as Record<string, string>,

  // DRAFT copy — replace with Ross's own bio before launch.
  about: {
    heading: "Meet Ross",
    paragraphs: [
      "Ross Widenor is a Munroe Falls neighbor running for mayor because he believes a small city can do big things when everyone has a seat at the table.",
      "He's asking for your vote to lead with equality, transparency and sustainability — and to keep the river, the parks and the people of Munroe Falls at the center of every decision.",
    ],
  },
};

export function donateLink(amount?: number) {
  if (!amount) return site.donateUrl;
  const sep = site.donateUrl.includes("?") ? "&" : "?";
  return `${site.donateUrl}${sep}amount=${amount}`;
}
