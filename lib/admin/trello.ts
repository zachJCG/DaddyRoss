import { z } from "zod";

const board = z.object({
  lists: z.array(z.object({ id: z.string(), name: z.string(), closed: z.boolean().optional(), pos: z.number().optional() })),
  cards: z.array(
    z.object({
      id: z.string(),
      idList: z.string(),
      name: z.string(),
      desc: z.string().optional(),
      due: z.string().nullish(),
      closed: z.boolean().optional(),
      pos: z.number().optional(),
      labels: z.array(z.object({ name: z.string().optional() })).optional(),
    }),
  ),
  checklists: z
    .array(
      z.object({
        idCard: z.string(),
        name: z.string(),
        checkItems: z.array(z.object({ name: z.string(), state: z.string().optional(), pos: z.number().optional() })),
      }),
    )
    .optional(),
});

export type BoardList = { name: string; cards: { title: string; details: string; due_on: string | null }[] };

/** Reads Trello's own board export (JSON). Archived lists and cards are left out. */
export function readTrello(text: string): BoardList[] | undefined {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return undefined;
  }
  const parsed = board.safeParse(json);
  if (!parsed.success) return undefined;
  const { lists, cards, checklists = [] } = parsed.data;
  const byPos = (a: { pos?: number }, b: { pos?: number }) => (a.pos ?? 0) - (b.pos ?? 0);

  return lists
    .filter((l) => !l.closed)
    .sort(byPos)
    .map((l) => ({
      name: l.name.trim().slice(0, 60) || "Untitled",
      cards: cards
        .filter((c) => c.idList === l.id && !c.closed && c.name.trim())
        .sort(byPos)
        .map((c) => {
          const labels = (c.labels ?? []).map((x) => x.name).filter(Boolean);
          const lists = checklists
            .filter((x) => x.idCard === c.id && x.checkItems.length)
            .map((x) => [`${x.name}:`, ...x.checkItems.sort(byPos).map((i) => `${i.state === "complete" ? "[x]" : "[ ]"} ${i.name}`)].join("\n"));
          return {
            title: c.name.trim().slice(0, 300),
            details: [c.desc?.trim(), labels.length && `Labels: ${labels.join(", ")}`, ...lists].filter(Boolean).join("\n\n").slice(0, 20000),
            // Trello stores UTC; an evening due time here is already the next day there.
            due_on: c.due && !isNaN(Date.parse(c.due)) ? new Date(c.due).toLocaleDateString("en-CA", { timeZone: "America/New_York" }) : null,
          };
        }),
    }));
}
