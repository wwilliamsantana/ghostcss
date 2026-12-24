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
  extra?: { name: string; declarations: string };
  contents?: string; child?: { name: string; declarations: string };
};

function lesson(order: number, data: Lesson) {
  const base = box(data.id, order, data.title, data.width, data.height, data.color, [data.concept], data.hint);
  const children = [data.child, data.extra].filter(item => item !== undefined);
  const selectors = children.map(item => "." + item.name);
  return {
    ...base, useReference: true, childSelectors: selectors,
    html: '<div class="' + data.id + '">' + (data.contents ?? "") + '</div>',
    starterCss: [base.selector, ...selectors].map(selector => selector + " {\n  \n}").join("\n\n"),
    solutionCss: base.selector + " {width:" + data.width + "px;height:" + data.height + "px;background:" + data.color + ";" + data.declarations + "}" +
      children.map(item => "\n." + item.name + " {" + item.declarations + "}").join(""),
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
  lesson(11, {id:"row",title:"Linha de três itens",width:156,height:44,color:"#312E81",concept:"flex e gap",
    brief:"Três caixas #C4B5FD de 44 px, em linha, com 12 px de intervalo.",hint:"Use flex em linha e gap.",declarations:"display:flex;gap:12px;",
    contents:'<div class="block"></div><div class="block"></div><div class="block"></div>',child:{name:"block",declarations:"width:44px;height:44px;background:#C4B5FD;"}}),
  lesson(12, {id:"column",title:"Coluna de itens",width:40,height:136,color:"#164E63",concept:"flex-direction",
    brief:"Três quadrados #67E8F9 de 40 px em coluna, com intervalo de 8 px.",hint:"Mude a direção do flex.",declarations:"display:flex;flex-direction:column;gap:8px;",
    contents:'<div class="block"></div><div class="block"></div><div class="block"></div>',child:{name:"block",declarations:"width:40px;height:40px;background:#67E8F9;"}}),
  lesson(13, {id:"navbar",title:"Barra de navegação",width:192,height:48,color:"#312E81",concept:"justify-content",
    brief:"Três itens #A5B4FC de 32 × 24 px, centralizados na altura e distribuídos de ponta a ponta.",hint:"Distribua o espaço entre os itens.",declarations:"display:flex;justify-content:space-between;align-items:center;",
    contents:'<div class="link"></div><div class="link"></div><div class="link"></div>',child:{name:"link",declarations:"width:32px;height:24px;background:#A5B4FC;"}}),
  lesson(14, {id:"grid",title:"Grade 2 × 2",width:100,height:100,color:"#164E63",concept:"grid e gap",
    brief:"Quatro quadrados #67E8F9 de 44 px em duas colunas, com 12 px de intervalo.",hint:"Defina duas colunas iguais.",declarations:"display:grid;grid-template-columns:repeat(2,44px);gap:12px;",
    contents:'<div class="cell"></div><div class="cell"></div><div class="cell"></div><div class="cell"></div>',child:{name:"cell",declarations:"width:44px;height:44px;background:#67E8F9;"}}),
  lesson(15, {id:"badge-card",title:"Badge sobre card",width:160,height:96,color:"#312E81",concept:"position e inset",
    brief:"Badge #FBBF24 de 40 × 24 px, a 8 px do topo e da direita do card.",hint:"Posicione o badge em relação ao card.",declarations:"position:relative;",
    contents:'<div class="badge"></div>',child:{name:"badge",declarations:"position:absolute;top:8px;right:8px;width:40px;height:24px;background:#FBBF24;"}}),
  lesson(16, {id:"layers",title:"Formas sobrepostas",width:144,height:104,color:"#1E1B4B",concept:"z-index",
    brief:"Quadrados de 64 px. Rosa #F472B6 na frente em (24, 12) e azul #38BDF8 atrás em (56, 28).",hint:"Use z-index para mudar a ordem sem mover os elementos.",declarations:"position:relative;",
    contents:'<div class="front"></div><div class="back"></div>',
    child:{name:"front",declarations:"position:absolute;left:24px;top:12px;width:64px;height:64px;background:#F472B6;z-index:1;"},
    extra:{name:"back",declarations:"position:absolute;left:56px;top:28px;width:64px;height:64px;background:#38BDF8;"}}),
  lesson(17, {id:"diamond",title:"Losango",width:80,height:80,color:"#C084FC",concept:"transform",
    brief:"Quadrado de 80 px girado 45° em torno do centro.",hint:"Use rotate em transform.",declarations:"transform:rotate(45deg);"}),
  lesson(18, {id:"horizon",title:"Sol e horizonte",width:160,height:90,color:"#1E3A8A",concept:"overflow",
    brief:"Sol #FDBA74 de 72 px, centralizado na horizontal, com o centro na borda inferior.",hint:"Recorte a metade inferior com overflow no contêiner.",declarations:"position:relative;overflow:hidden;",
    contents:'<div class="sun"></div>',child:{name:"sun",declarations:"position:absolute;left:44px;bottom:-36px;width:72px;height:72px;background:#FDBA74;border-radius:50%;"}}),
  lesson(19, {id:"gradient",title:"Cartão com gradiente",width:160,height:92,color:"#7C3AED",concept:"linear-gradient",
    brief:"Gradiente da esquerda #7C3AED para a direita #38BDF8, com raio de 12 px.",hint:"Defina direção e duas cores em linear-gradient.",declarations:"background-image:linear-gradient(to right,#7C3AED,#38BDF8);border-radius:12px;"}),
  lesson(20, {id:"composition",title:"Composição final",width:176,height:112,color:"#312E81",concept:"grade, borda e alinhamento",
    brief:"Borda #A5B4FC de 4 px, raio de 12 px e dois círculos #FBBF24 de 44 px no centro, separados por 16 px.",hint:"Combine box-sizing, flex, gap e border-radius.",
    declarations:"box-sizing:border-box;border:4px solid #A5B4FC;border-radius:12px;display:flex;justify-content:center;align-items:center;gap:16px;",
    contents:'<div class="dot"></div><div class="dot"></div>',child:{name:"dot",declarations:"width:44px;height:44px;border-radius:50%;background:#FBBF24;"}}),
]);
