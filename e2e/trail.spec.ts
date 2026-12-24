import { expect, test } from "@playwright/test";
import { exercises } from "../src/features/challenges/catalog";

const mistakes = ["border-radius:0", "border-radius:4px", "border-color:red", "padding:8px",
  "gap:0", "font-weight:normal", "box-shadow:none", "justify-content:flex-start"];

test("desbloqueia a trilha em ordem e rejeita erros específicos dos oito novos níveis", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  const editor = page.getByRole("textbox");
  const menu = page.getByRole("button", {name:"Menu de desafios"});
  const verify = page.getByRole("button", {name:"Verificar"});
  for (const [index, lesson] of exercises.entries()) {
    await expect(page.getByRole("heading")).toHaveText(String(lesson.order).padStart(2,"0") + " · " + lesson.title);
    await menu.hover();
    const levels = page.locator("#levels button[aria-current], #levels button:disabled");
    await expect(levels).toHaveCount(exercises.length - index);
    await expect(page.getByRole("button", {name: new RegExp(" · " + lesson.title + "$")})).toBeEnabled();
    await page.keyboard.press("Escape");
    if (index >= 2) {
      await editor.fill(lesson.solutionCss + "\n" + lesson.selector + " {" + mistakes[index-2] + "}");
      await verify.click();
      await expect(page.getByRole("status")).toContainText("Confira");
    }
    await editor.fill(lesson.solutionCss);
    await editor.focus();
    await expect(editor).toHaveCSS("cursor", /text-cursor\.svg/);
    await expect(page.locator(".cm-cursor").first()).toHaveCSS("border-left-color","rgb(255, 255, 255)");
    await verify.click();
  }
  await expect(page.getByRole("status")).toContainText("concluiu os dez");
  await page.reload();
  await expect(page.getByRole("heading")).toHaveText("10 · Caixa centralizada");
});
