import { expect, test } from "@playwright/test";
import { exercises } from "../src/features/challenges/catalog";

const mistakes = ["border-radius:0", "border-radius:4px", "border-color:red", "padding:8px",
  "gap:0", "font-weight:normal", "box-shadow:none", "justify-content:flex-start",
  "gap:0", "flex-direction:row", "justify-content:center", "grid-template-columns:44px",
  ".badge {right:0}", ".front {z-index:0}", "transform:none", "overflow:visible",
  "background-image:linear-gradient(to left,#7C3AED,#38BDF8)", "border-width:0"];

test("desbloqueia a trilha em ordem e rejeita erros específicos dos níveis 03 a 20", async ({ page }) => {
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
      await editor.fill(lesson.solutionCss + "\n" + (mistakes[index-2].startsWith(".") ? mistakes[index-2] : lesson.selector + " {" + mistakes[index-2] + "}"));
      await verify.click();
      await expect(page.getByRole("status")).toContainText("Confira");
    }
    await editor.fill(lesson.solutionCss);
    await editor.focus();
    await expect(editor).toHaveCSS("cursor", /text-cursor\.svg/);
    await expect(page.locator(".cm-cursor").first()).toHaveCSS("border-left-color","rgb(255, 255, 255)");
    await verify.click();
  }
  await expect(page.getByRole("status")).toContainText("concluiu os 20");
  await page.reload();
  await expect(page.getByRole("heading")).toHaveText("20 · Composição final");
});
