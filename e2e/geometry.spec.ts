import { expect, test } from "@playwright/test";

const base = "width:120px;height:120px;background:#8b5cf6;";
const cases = [
  { name: "propriedades lógicas e cor sRGB", css: "inline-size:120px;block-size:120px;background-color:color(srgb 0.545098 0.360784 0.964706)", pass: true },
  { name: "proporção e raio percentual nulo", css: "width:120px;aspect-ratio:1;background:rgb(139 92 246);border-radius:0%", pass: true },
  { name: "transformação identidade", css: base + "transform:translateX(0)", pass: true },
  { name: "limite inclusivo de largura e posição", css: base + "width:121px;transform:translateY(1px)", pass: true },
  { name: "largura fora da tolerância", css: base + "width:121.5px", pass: false },
  { name: "altura fora da tolerância", css: base + "height:118px", pass: false },
  { name: "canal de cor incorreto", css: base + "background:#8b5cf5", pass: false },
  { name: "cor translúcida", css: base + "background:rgb(139 92 246 / 50%)", pass: false },
  { name: "canto arredondado", css: base + "border-bottom-right-radius:10px", pass: false },
  { name: "borda lateral", css: base + "box-sizing:border-box;border-left:2px solid red", pass: false },
  { name: "preenchimento parcial", css: base + "box-sizing:border-box;padding:10px;background-clip:content-box", pass: false },
  { name: "deslocamento horizontal", css: base + "transform:translateX(1.5px)", pass: false },
  { name: "deslocamento vertical", css: base + "transform:translateY(-2px)", pass: false },
];

for (const fixture of cases) {
  test(fixture.name, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("textbox", { name: "Editor CSS" }).fill(".square {" + fixture.css + "}");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(page.getByRole("status")).toContainText(fixture.pass ? "Quadrado concluído" : "Confira");
    await expect(page.getByRole("heading")).toContainText(fixture.pass ? "Retângulo" : "Quadrado básico");
  });
}
