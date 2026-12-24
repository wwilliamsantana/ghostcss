import { exercises } from "../src/features/challenges/catalog";
import { expect, test } from "@playwright/test";
test("layout, menu, soluções e avanço", async ({ page }) => {
  await page.setViewportSize({width:1440,height:810});
  await page.goto("/");
  const editor = page.getByRole("textbox",{name:"Editor CSS"});
  await expect(editor).toBeVisible();
  expect(await page.locator("section").evaluateAll(nodes => nodes.map(n=>n.clientWidth))).toEqual([720,719]);
  expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBe(810);
  await page.screenshot({path:"test-results/ghostcss-desktop.png"});
  const menu = page.getByRole("button",{name:"Menu de desafios"});
  await menu.hover();
  await expect(page.getByRole("button",{name:"02 · Retângulo"})).toBeDisabled();
  await page.mouse.move(650,350);
  await expect(menu).toHaveAttribute("aria-expanded","false");
  await menu.focus(); await page.keyboard.press("Enter"); await page.keyboard.press("Tab");
  await expect(page.getByRole("button",{name:"01 · Quadrado básico"})).toBeFocused();
  await page.keyboard.press("Escape"); await expect(menu).toBeFocused();
  const verify = page.getByRole("button",{name:"Verificar"});
  await verify.click(); await expect(page.getByRole("status")).toContainText("Confira");
  await editor.fill(".square {width:120px;height:120px;background-color:#8b5cf6}");
  await verify.click(); await expect(page.getByRole("heading")).toHaveText("02 · Retângulo");
  await editor.fill(".rectangle {width:180px;height:96px;background:#38bdf8}");
  await verify.click(); await expect(page.getByRole("heading")).toContainText("Círculo");
  await page.setViewportSize({width:375,height:667});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
  expect(await page.locator("section").last().evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThan(300);
});

test("atualiza o preview durante a edição, inclusive com borda e padding", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Editor CSS" });
  await editor.fill(".square { width: 72px; height: 40px; background: coral; padding: 3px; border: 2px solid white; }");
  const shape = page.frameLocator("iframe").locator(".square");
  await expect(shape).toHaveCSS("width", "72px");
  await expect(shape).toHaveCSS("background-color", "rgb(255, 127, 80)");
  await expect(shape).toHaveCSS("border-top-width", "2px");
  await editor.fill(".square { width: 90px; height: 40px; background: blue; }");
  await expect(shape).toHaveCSS("width", "90px");
  await expect(shape).toHaveCSS("background-color", "rgb(0, 0, 255)");
});

test("valida a geometria e as soluções de referência do catálogo", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", { name: "Editor CSS" });
  const verify = page.getByRole("button", { name: "Verificar" });
  const square = exercises[0];
  for (const change of ["width: 118px", "height: 125px", "background: red", "border-radius: 20px", "margin-left: 12px", "opacity: 0"]) {
    await editor.fill(square.solutionCss.replace("}", change + "; }"));
    await verify.click();
    await expect(page.getByRole("status")).toContainText("Confira");
    await expect(page.getByRole("heading")).toContainText(square.title);
  }
  for (const exercise of exercises) {
    await editor.fill(exercise.solutionCss);
    await verify.click();
      if (exercise.order < exercises.length) await expect(page.getByRole("heading")).toContainText(exercises[exercise.order].title);
  }
  await expect(page.getByRole("status")).toContainText("concluiu");
});

test("edita, realça CSS, desfaz, refaz e verifica pelo teclado", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByRole("textbox", {name: "Editor CSS"});
  await editor.fill(".square { width: 120px; }");
  await expect(editor.getByText("width", {exact:true})).toHaveCSS("color", "rgb(196, 181, 253)");
  await editor.press("Control+Enter");
  await expect(page.getByRole("status")).toContainText("Confira");
  await editor.press("End");
  await editor.press("x");
  await expect(page.getByRole("status")).toBeEmpty();
  await editor.press("Control+z");
  await expect(editor).toHaveText(".square { width: 120px; }", {useInnerText:true});
  await editor.press("Control+Shift+KeyZ");
  await expect(editor).toContainText("}x");
  await editor.fill(exercises[0].solutionCss);
  await editor.press("Control+Enter");
  await expect(page.getByRole("heading")).toContainText("Retângulo");
  await expect(editor).toContainText(".rectangle");
});
