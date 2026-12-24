import { expect, test } from "@playwright/test";
import { exercises } from "../src/features/challenges/catalog";

test("descarta verificações e avanços obsoletos e conserva o rascunho", async ({page}) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", {name:"Editor CSS"});
  const verify = page.locator("button.verify");
  const status = page.getByRole("status");
  await editor.fill(exercises[0].solutionCss);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await verify.dispatchEvent("click");
  await expect(verify).toBeDisabled();
  const draft = ".square { width: 60px; }";
  await editor.fill(draft);
  await page.clock.runFor(600);
  await expect(status).toHaveAttribute("data-state","editing");
  await verify.dispatchEvent("click");
  await page.clock.runFor(100);
  await expect(status).toHaveAttribute("data-state","failed");
  await expect(editor).toHaveText(draft);

  await editor.fill(exercises[0].solutionCss);
  await verify.dispatchEvent("click");
  await page.clock.runFor(100);
  await expect(status).toHaveAttribute("data-state","passed");
  await editor.fill(draft);
  await page.clock.runFor(600);
  await expect(page.getByRole("heading")).toContainText("Quadrado básico");
  await expect(editor).toHaveText(draft);
});

test("preserva o CSS após erro técnico e permite verificar novamente", async ({page}) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", {name:"Editor CSS"});
  const draft = exercises[0].solutionCss;
  await editor.fill(draft);
  const style = page.frameLocator("iframe").locator("#user-style");
  await style.evaluate(el => el.id = "temporariamente-indisponivel");
  await page.getByRole("button",{name:"Verificar"}).click();
  await expect(page.getByRole("status")).toHaveAttribute("data-state","error");
  await expect(editor).toHaveText(draft);
  await page.frameLocator("iframe").locator("#temporariamente-indisponivel").evaluate(el => el.id = "user-style");
  await page.getByRole("button",{name:"Verificar"}).click();
  await expect(page.getByRole("heading")).toContainText("Retângulo");
});
