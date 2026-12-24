import { expect, test } from "@playwright/test";
import { exercises } from "../src/features/challenges/catalog";

test("restaura o Retângulo e revisa os dois rascunhos pelo menu", async ({page}) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", {name:"Editor CSS"});
  await editor.fill(exercises[0].solutionCss);
  await page.getByRole("button", {name:"Verificar"}).click();
  await expect(page.getByRole("heading")).toContainText("Retângulo");
  const draft = ".rectangle {width: 94px;}";
  await editor.fill(draft);
  await page.reload();
  await expect(page.getByRole("heading")).toContainText("Retângulo");
  await expect(editor).toHaveText(draft);
  const menu = page.getByRole("button",{name:"Menu de desafios"});
  await menu.hover();
  await page.getByRole("button",{name:"01 · Quadrado básico"}).click();
  await expect(editor).toHaveText(exercises[0].solutionCss);
  await page.reload();
  await expect(page.getByRole("heading")).toContainText("Quadrado básico");
  await menu.hover();
  await page.getByRole("button",{name:"02 · Retângulo"}).click();
  await expect(editor).toHaveText(draft);
  await menu.hover();
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button",{name:"Apagar todo o progresso"}).click();
  await page.reload();
  await expect(editor).toHaveText(exercises[0].starterCss);
  await menu.hover();
  await expect(page.getByRole("button",{name:"02 · Retângulo"})).toBeDisabled();
});

test("permite avançar em memória se a gravação falhar", async ({page}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Quota", "QuotaExceededError"); };
  });
  await page.goto("/");
  await page.getByRole("textbox").fill(exercises[0].solutionCss);
  await page.getByRole("button",{name:"Verificar"}).click();
  await expect(page.getByRole("heading")).toContainText("Retângulo");
  await expect(page.getByRole("status")).toContainText("Armazenamento indisponível");
});
