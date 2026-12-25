import { expect, test } from "@playwright/test";
import { exercises } from "../src/features/challenges/catalog";

for (const viewport of [{ width: 1440, height: 810 }, { width: 375, height: 667 }]) {
  test.describe(`preview em ${viewport.width}px`, () => {
    test.use({ viewport, deviceScaleFactor: viewport.width === 375 ? 2 : 1 });
    test("isola o CSS e alinha os dois alvos antes da verificação", async ({ page }) => {
      const requests: string[] = [];
      await page.route("https://asset.invalid/**", route => {
        requests.push(route.request().url());
        return route.abort();
      });
      await page.goto("/");
      const editor = page.getByRole("textbox", { name: "Editor CSS" });
      const iframe = page.locator("iframe");
      const target = page.locator(".target");
      const button = page.getByRole("button", { name: "Verificar" });
      const buttonColor = await button.evaluate(el => getComputedStyle(el).color);

      for (const exercise of exercises.slice(0,2)) {
        const shape = page.frameLocator("iframe").locator(exercise.selector);
        await expect(iframe).toHaveAttribute("sandbox", "allow-same-origin");
        await expect(target).toHaveCSS("pointer-events", "none");
        await expect(page.frameLocator("iframe").locator(".target, .canvas")).toHaveCount(0);
        await editor.fill(exercise.solutionCss);
        await expect(shape).toHaveCSS("width", exercise.width + "px");
        for (const draft of [
          "button { color: red }",
          '@import "https://asset.invalid/theme.css";' + exercise.solutionCss,
          exercise.selector + " { background-image: url(https://asset.invalid/preview.png) }",
        ]) {
          await editor.fill(draft);
          await expect(shape).toHaveCSS("width", "0px");
          await expect(button).toHaveCSS("color", buttonColor);
          await editor.fill(exercise.solutionCss);
          await expect(shape).toHaveCSS("width", exercise.width + "px");
        }
        for (const scale of [1, 0.75]) {
          await page.locator(".stage").evaluate((el, value) => {
            el.style.transform = "scale(" + value + ")";
          }, scale);
          const frameBox = await iframe.boundingBox();
          const outline = await target.boundingBox();
          if (!frameBox || !outline) throw new Error("Preview invisível");
          const rect = await shape.evaluate(el => el.getBoundingClientRect().toJSON());
          const sx = frameBox.width / exercise.viewport.width;
          const sy = frameBox.height / exercise.viewport.height;
          expect(frameBox.x + rect.left * sx).toBeCloseTo(outline.x, 1);
          expect(frameBox.y + rect.top * sy).toBeCloseTo(outline.y, 1);
          expect(frameBox.x + rect.right * sx).toBeCloseTo(outline.x + outline.width, 1);
          expect(frameBox.y + rect.bottom * sy).toBeCloseTo(outline.y + outline.height, 1);
        }
        await button.click();
      if (exercise.order === 1) await expect(page.getByRole("heading")).toContainText("Retângulo");
      }
      await expect(page.getByRole("heading")).toContainText("Círculo");
      expect(requests).toEqual([]);
    });
  });
}
