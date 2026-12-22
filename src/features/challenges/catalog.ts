import { catalogSchema } from "./schema";

function box(id: string, order: number, title: string, width: number, height: number, color: string, concepts: string[], hint: string) {
  const selector = "." + id;
  return {
    id, order, title, selector, width, height, color, concepts,
    rank: "beginner",
    html: '<div class="' + id + '"></div>',
    starterCss: selector + " {\n  \n}",
    solutionCss: selector + " { width: " + width + "px; height: " + height + "px; background: " + color + "; }",
    viewport: { width: 240, height: 160 },
    specs: [{ label: "Dimensões", value: width + " × " + height + " px" }, { label: "Cor", value: color }],
    hints: [hint],
    validation: { strategy: "geometry", tolerance: 1 },
  };
}

export const exercises = catalogSchema.parse([
  box("square", 1, "Quadrado básico", 120, 120, "#8B5CF6", ["width", "height", "background"],
    "Dica: defina width, height e background na classe .square."),
  box("rectangle", 2, "Retângulo", 180, 96, "#38BDF8", ["proporções", "dimensões independentes"],
    "Dica: na classe .rectangle, use uma largura maior que a altura."),
]);
