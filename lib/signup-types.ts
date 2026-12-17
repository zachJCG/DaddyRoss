export const SIGNUP_TYPES = {
  volunteer: "Volunteer",
  "yard-sign": "Yard sign",
  host: "Host a meet-and-greet",
  updates: "Stay updated",
} as const;
export type SignupType = keyof typeof SIGNUP_TYPES;
