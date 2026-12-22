export const exercises = [
  { title: "Quadrado básico", selector: ".square", width: 120, height: 120, color: "#8B5CF6", rgb: "rgb(139, 92, 246)" },
  { title: "Retângulo", selector: ".rectangle", width: 180, height: 96, color: "#38BDF8", rgb: "rgb(56, 189, 248)" },
] as const;
export type Exercise = typeof exercises[number];
export const starter = (exercise: Exercise) => exercise.selector + " {\n  \n}";

// Reconstrói somente regras da forma e propriedades locais dos dois exercícios.
export function renderCode(doc: Document, exercise: Exercise, code: string, verify = false) {
  const sheet = new CSSStyleSheet();
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, "");
  if (clean.length > 20000 || /[@\\]|url\s*\(|image-set\s*\(/i.test(clean)) return false;
  sheet.replaceSync(clean);
  let css = "";
  const allowed = /^(width|height|inline-size|block-size|background(-[a-z-]+)?|padding(-left|-right|-top|-bottom)?|border(-radius)?|margin(-left|-right|-top|-bottom)?|transform|opacity|display|visibility|box-sizing)$/;
  for (const rule of sheet.cssRules) {
    if (!(rule instanceof CSSStyleRule) || rule.selectorText !== exercise.selector || rule.cssRules.length) return false;
    if (verify && Array.from(rule.style).some(property => !allowed.test(property))) return false;
    css += rule.cssText;
  }
  const style = doc.getElementById("user-style");
  if (!style) return false;
  style.textContent = css;
  return true;
}

export function matches(doc: Document, exercise: Exercise) {
  const el = doc.querySelector(exercise.selector);
  if (!el || !doc.defaultView) return false;
  const rect = el.getBoundingClientRect();
  const style = doc.defaultView.getComputedStyle(el);
  const near = (a: number, b: number) => Math.abs(a - b) <= 1;
  return near(rect.width, exercise.width) && near(rect.height, exercise.height)
    && near(rect.x + rect.width / 2, doc.documentElement.clientWidth / 2)
    && near(rect.y + rect.height / 2, doc.documentElement.clientHeight / 2)
    && style.backgroundColor === exercise.rgb && style.backgroundImage === "none"
    && style.visibility === "visible" && style.opacity === "1" && style.borderRadius === "0px"
    && style.borderTopWidth === "0px" && style.transform === "none";
}

