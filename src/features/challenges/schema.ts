import { z } from "zod";

const text = z.string().trim().min(1);
const dimension = z.number().int().positive();
const challenge = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  order: dimension,
  title: text,
  rank: z.enum(["beginner", "apprentice", "intermediate", "advanced", "master"]),
  concepts: z.array(text).min(1),
  html: text,
  selector: z.string().regex(/^\.[a-z][a-z0-9-]*$/),
  childSelectors: z.array(z.string().regex(/^\.[a-z][a-z0-9-]*$/)).default([]),
  useReference: z.boolean().default(false),
  starterCss: z.string().min(1),
  solutionCss: text,
  viewport: z.object({ width: dimension, height: dimension }),
  width: dimension,
  height: dimension,
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  specs: z.array(z.object({ label: text, value: text })).min(1),
  hints: z.array(text),
  validation: z.strictObject({ strategy: z.literal("geometry"), tolerance: z.number().nonnegative() }),
});

export type Challenge = z.infer<typeof challenge>;

export const catalogSchema = z.array(challenge).min(1).superRefine((items, ctx) => {
  const ids = new Set<string>();
  items.forEach((item, i) => {
    if (ids.has(item.id)) ctx.addIssue({ code: "custom", path: [i, "id"], message: "ID duplicado" });
    if (item.order !== i + 1) ctx.addIssue({ code: "custom", path: [i, "order"], message: "Ordem descontínua" });
    ids.add(item.id);
  });
});
