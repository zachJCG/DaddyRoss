export const SIGNUP_TYPES = {
  volunteer: "Volunteer",
  "yard-sign": "Yard sign",
  host: "Host a meet-and-greet",
  updates: "Stay updated",
} as const;

/** ZIP code for Munroe Falls, Ohio. Yard signs are only delivered in the city. */
export const MUNROE_FALLS_ZIP = "44262";
export type SignupType = keyof typeof SIGNUP_TYPES;

/** "Volunteer, Yard sign" */
export const typeList = (types: SignupType[]) => types.map((t) => SIGNUP_TYPES[t]).join(", ");
