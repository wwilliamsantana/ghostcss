import { expect, test } from "vitest";
import { exercises } from "../features/challenges/catalog";
import { catalogSchema } from "../features/challenges/schema";

test("publica vinte exercícios com o contrato do piloto", () => {
  expect(exercises.map(item => item.id)).toEqual(["square", "rectangle", "circle", "rounded", "frame", "padded", "pair", "button", "card", "center", "row", "column", "navbar", "grid", "badge-card", "layers", "diamond", "horizon", "gradient", "composition"]);
  expect(exercises[0]).toMatchObject({
    html: '<div class="square"></div>', starterCss: ".square {\n  \n}",
    width: 120, height: 120, color: "#8B5CF6",
    validation: { strategy: "geometry", tolerance: 1 },
  });
});

test.each([
  { id: "rectangle" }, { order: 3 }, { solutionCss: " " }, { width: 0 },
  { viewport: { width: -1, height: 100 } }, { validation: { strategy: "visual" } },
])("rejeita entrada inválida %j", patch => {
  expect(catalogSchema.safeParse([{ ...exercises[0], ...patch }, exercises[1]]).success).toBe(false);
});
