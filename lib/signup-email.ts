import { SIGNUP_TYPES } from "./signup-types";
import type { Signup } from "./signup";

/** The email a Get Involved form turns into, plus links that open it ready to send. */
export function signupEmail(to: string, s: Signup) {
  const label = SIGNUP_TYPES[s.type];
  const name = `${s.firstName} ${s.lastName}`;
  const subject = `${label}: ${name}`;
  const lines = [
    "Hi Ross,",
    "",
    "I'd like to get involved.",
    "",
    `How I'd like to help: ${label}`,
    `Name: ${name}`,
    s.email && `Email: ${s.email}`,
    s.phone && `Phone: ${s.phone}`,
    s.address && `Address: ${s.address}`,
    `ZIP: ${s.zip}`,
    // If the website couldn't save a copy, this email is the campaign's only record of consent.
    "OK to contact me about this: Yes",
    ...(s.message ? ["", s.message] : []),
  ].filter((l) => l !== undefined);

  const enc = encodeURIComponent;
  // mailto bodies need CRLF line breaks (RFC 6068).
  const body = enc(lines.join("\n").replace(/\r?\n/g, "\r\n"));
  return {
    text: lines.join("\n"),
    mailto: `mailto:${to}?subject=${enc(subject)}&body=${body}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${enc(subject)}&body=${body}`,
  };
}
