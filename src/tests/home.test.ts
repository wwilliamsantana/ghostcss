import { expect, test } from "vitest";
import { exercises, starter } from "../features/exercises";
test("oferece dois exercícios com classes e dimensões distintas", () => {
  expect(exercises).toHaveLength(2);
  expect(starter(exercises[0])).toBe(".square {\n  \n}");
  expect(exercises[1].width).toBeGreaterThan(exercises[1].height);
});
