import { expect, test } from "@playwright/test";

for (const viewport of [{width:1440,height:810}, {width:375,height:667}]) {
  test.describe(`visual ${viewport.width}px`, () => {
    test.use({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
    test("preserva o estado inicial do workspace", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("textbox")).toBeVisible();
      await expect(page.locator(".target")).toBeVisible();
      if (viewport.width === 1440) {
        // A referência aprovada tem 2880 × 1620 e retrata o layout em escala 2×.
        expect((await page.locator("header").boundingBox())!.height).toBe(72);
        expect((await page.getByRole("region", { name: "Editor CSS" }).boundingBox())!.width).toBe(720);
        const target = (await page.locator(".target").boundingBox())!;
        expect(target.width).toBe(120);
        expect(target.height).toBe(120);
        expect(Math.abs(target.y + target.height / 2 - 470)).toBeLessThanOrEqual(1);
        expect(Math.abs(target.x + target.width / 2 - 1080)).toBeLessThanOrEqual(1);
      }
      await expect(page).toHaveScreenshot(`workspace-${viewport.width}.png`, {
        animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.001,
      });
    });
  });
}
