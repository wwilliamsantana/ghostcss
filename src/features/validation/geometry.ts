import type { Challenge } from "../challenges/schema";
// Reconstrói somente regras da forma e propriedades locais dos dois exercícios.
export function renderCode(doc: Document, exercise: Challenge, code: string, verify = false) {
  if (code.length > 20000) return false;
  const sheet = new CSSStyleSheet();
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/[@\\]|url\s*\(|image-set\s*\(/i.test(clean)) return false;
  sheet.replaceSync(clean);
  let css = "";
  const allowed = /^(width|height|inline-size|block-size|aspect-ratio|background(-[a-z-]+)?|padding(-left|-right|-top|-bottom)?|border(-((top|bottom)-(left|right)-)?radius|-(top|right|bottom|left)-(color|width|style))?|margin(-left|-right|-top|-bottom)?|transform|opacity|display|visibility|box-sizing)$/;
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
  if (!el || !doc.defaultView || doc.body.childElementCount !== 1 || el.parentElement !== doc.body || el.childElementCount) return false;
  const rect = el.getBoundingClientRect();
  const style = doc.defaultView.getComputedStyle(el);
  const near = (a: number, b: number) => Math.abs(a - b) <= exercise.validation.tolerance;
  const ctx = doc.createElement("canvas").getContext("2d");
  if (!ctx) return false;
  // O navegador converte as duas cores para o mesmo espaço sRGB de 8 bits.
  function rgba(color: string) {
    ctx!.clearRect(0, 0, 1, 1);
    ctx!.fillStyle = color;
    ctx!.fillRect(0, 0, 1, 1);
    return ctx!.getImageData(0, 0, 1, 1).data;
  }
  const expected = rgba(exercise.color);
  const sameColor = rgba(style.backgroundColor).every((channel, i) => channel === expected[i]);
  const matrix = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
  const translationOnly = matrix.is2D && matrix.a === 1 && matrix.d === 1 && matrix.b === 0 && matrix.c === 0;
  const squareCorners = [style.borderTopLeftRadius, style.borderTopRightRadius,
    style.borderBottomLeftRadius, style.borderBottomRightRadius].every(radius =>
    radius.split(" ").every(value => parseFloat(value) === 0));
  const borderless = [style.borderTopWidth, style.borderRightWidth,
    style.borderBottomWidth, style.borderLeftWidth].every(width => width === "0px");
  const fullFill = ["border-box", "padding-box"].includes(style.backgroundClip)
    || (style.backgroundClip === "content-box" && [style.paddingTop, style.paddingRight,
      style.paddingBottom, style.paddingLeft].every(padding => padding === "0px"));
  return near(rect.width, exercise.width) && near(rect.height, exercise.height)
    && near(rect.x + rect.width / 2, doc.documentElement.clientWidth / 2)
    && near(rect.y + rect.height / 2, doc.documentElement.clientHeight / 2)
    && sameColor && style.backgroundImage === "none"
    && style.visibility === "visible" && style.opacity === "1" && squareCorners
    && borderless && fullFill && translationOnly;
}
