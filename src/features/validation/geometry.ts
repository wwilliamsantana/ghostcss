import type { Challenge } from "../challenges/schema";
// Reconstrói somente regras da forma e propriedades locais dos dois exercícios.
export function renderCode(doc: Document, exercise: Challenge, code: string, verify = false) {
  if (code.length > 20000) return false;
  const sheet = new CSSStyleSheet();
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/[@\\]|url\s*\(|image-set\s*\(/i.test(clean)) return false;
  sheet.replaceSync(clean);
  let css = "";
  const allowed = /^(width|height|inline-size|block-size|background(-[a-z-]+)?|padding(-left|-right|-top|-bottom)?|border(-((top|bottom)-(left|right)-)?radius)?|margin(-left|-right|-top|-bottom)?|transform|opacity|display|visibility|box-sizing)$/;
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

export function matches(doc: Document, exercise: Challenge) {
  const el = doc.querySelector(exercise.selector);
  if (!el || !doc.defaultView) return false;
  const rect = el.getBoundingClientRect();
  const style = doc.defaultView.getComputedStyle(el);
  const near = (a: number, b: number) => Math.abs(a - b) <= exercise.validation.tolerance;
  const channels = exercise.color.slice(1).match(/../g)!.map(hex => parseInt(hex, 16));
  const expectedColor = "rgb(" + channels.join(", ") + ")";
  return near(rect.width, exercise.width) && near(rect.height, exercise.height)
    && near(rect.x + rect.width / 2, doc.documentElement.clientWidth / 2)
    && near(rect.y + rect.height / 2, doc.documentElement.clientHeight / 2)
    && style.backgroundColor === expectedColor && style.backgroundImage === "none"
    && style.visibility === "visible" && style.opacity === "1" && style.borderRadius === "0px"
    && style.borderTopWidth === "0px" && style.transform === "none";
}
