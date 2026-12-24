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

type Lesson = {
  id: string; title: string; width: number; height: number; color: string;
  concept: string; brief: string; hint: string; declarations: string;
  contents?: string; child?: { name: string; declarations: string };
};

function lesson(order: number, data: Lesson) {
  const base = box(data.id, order, data.title, data.width, data.height, data.color, [data.concept], data.hint);
  const selectors = data.child ? ["." + data.child.name] : [];
  return {
    ...base, useReference: true, childSelectors: selectors,
    html: '<div class="' + data.id + '">' + (data.contents ?? "") + '</div>',
    starterCss: [base.selector, ...selectors].map(selector => selector + " {\n  \n}").join("\n\n"),
    solutionCss: base.selector + " {width:" + data.width + "px;height:" + data.height + "px;background:" + data.color + ";" + data.declarations + "}" +
      (data.child ? "\n." + data.child.name + " {" + data.child.declarations + "}" : ""),
    specs: [...base.specs, { label: "Objetivo", value: data.brief }],
  };
}

export const exercises = catalogSchema.parse([
  box("square", 1, "Quadrado básico", 120, 120, "#8B5CF6", ["width", "height", "background"],
    "Dica: defina width, height e background na classe .square."),
  box("rectangle", 2, "Retângulo", 180, 96, "#38BDF8", ["proporções", "dimensões independentes"],
    "Dica: na classe .rectangle, use uma largura maior que a altura."),
  lesson(3, {id:"circle", title:"Círculo", width:100, height:100, color:"#F472B6", concept:"border-radius",
    brief:"Círculo de 100 px de diâmetro.", hint:"Arredonde a caixa até formar um círculo.", declarations:"border-radius:50%;"}),
  lesson(4, {id:"rounded", title:"Quadrado arredondado", width:112, height:112, color:"#A78BFA", concept:"border-radius em px",
    brief:"Raio de 18 px em cada canto.", hint:"Use uma medida em pixels para o raio.", declarations:"border-radius:18px;"}),
  lesson(5, {id:"frame", title:"Moldura", width:144, height:96, color:"#312E81", concept:"border e box-sizing",
    brief:"Borda sólida de 6 px, #A5B4FC, incluída nas dimensões.", hint:"Conte a borda dentro da largura e da altura.", declarations:"box-sizing:border-box;border:6px solid #A5B4FC;"}),
  lesson(6, {id:"padded", title:"Caixa com espaço interno", width:144, height:88, color:"#0F766E", concept:"padding",
    brief:"Espaço interno de 16 px ao redor do miolo #99F6E4.", hint:"Preencha a área de conteúdo com .core.", declarations:"box-sizing:border-box;padding:16px;",
    contents:'<div class="core"></div>', child:{name:"core",declarations:"width:100%;height:100%;background:#99F6E4;"}}),
  lesson(7, {id:"pair", title:"Duas caixas", width:116, height:48, color:"#11101C", concept:"espaçamento",
    brief:"Duas caixas de 48 × 48 px, #FBBF24, separadas por 20 px.", hint:"Use flex e ajuste o espaço entre os dois itens.", declarations:"display:flex;gap:20px;",
    contents:'<div class="tile"></div><div class="tile"></div>', child:{name:"tile",declarations:"width:48px;height:48px;background:#FBBF24;"}}),
  lesson(8, {id:"button", title:"Botão", width:120, height:44, color:"#7C3AED", concept:"tipografia e alinhamento",
    brief:"Texto branco centralizado, Arial 16 px em negrito, raio 8 px.", hint:"Centralize o rótulo nos dois eixos.", declarations:"display:grid;place-items:center;border-radius:8px;color:white;font:bold 16px Arial;",
    contents:'<span class="label">Continuar</span>',child:{name:"label",declarations:""}}),
  lesson(9, {id:"card", title:"Card com sombra", width:144, height:88, color:"#EDE9FE", concept:"box-shadow",
    brief:"Raio 12 px. Sombra #4C1D95, deslocamento (0, 6 px), desfoque 8 px.", hint:"A ordem da sombra é horizontal, vertical, desfoque e cor.", declarations:"border-radius:12px;box-shadow:0 6px 8px #4C1D95;"}),
  lesson(10, {id:"center", title:"Caixa centralizada", width:176, height:112, color:"#164E63", concept:"flex e alinhamento",
    brief:"Centralize o item .item de 48 × 48 px, #67E8F9, nos dois eixos.", hint:"Alinhe nos eixos principal e transversal do contêiner.", declarations:"display:flex;align-items:center;justify-content:center;",
    contents:'<div class="item"></div>',child:{name:"item",declarations:"width:48px;height:48px;background:#67E8F9;"}}),
]);
