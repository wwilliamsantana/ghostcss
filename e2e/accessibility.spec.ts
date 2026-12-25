import { expect, test } from "@playwright/test";

test("percorre o menu e o editor apenas pelo teclado", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menu de desafios" });
  await expect(page.getByRole("textbox")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Space");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "01 · Quadrado básico" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Mostrar dica" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("width");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Verificar" })).toBeFocused();
  await page.keyboard.press("Tab");
  const editor = page.getByRole("textbox", { name: "Editor CSS" });
  await expect(editor).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(editor).not.toBeFocused();
});

test.describe("celular com toque", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  test("abre, fecha e usa o menu sem hover em tela estreita", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Menu de desafios" });
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("button", { name: "02 · Retângulo" })).toBeDisabled();
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.tap();
    await page.getByRole("heading").tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.tap();
    await page.getByRole("button", { name: "Mostrar dica" }).tap();
    await expect(page.getByRole("status")).toContainText("Dica");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const editor = await page.getByRole("region", { name: "Editor CSS" }).boundingBox();
    const preview = await page.getByRole("region", { name: "Resultado" }).boundingBox();
    expect(preview!.y).toBeGreaterThan(editor!.y);
    expect((await trigger.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  });
});
