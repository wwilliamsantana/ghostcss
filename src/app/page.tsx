"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { exercises } from "../features/challenges/catalog";
import { matches, renderCode } from "../features/validation/geometry";
const Editor = dynamic(() => import("../components/Editor"), { ssr: false });

export default function Home() {
  const [level, setLevel] = useState(0);
  const [unlocked, unlock] = useState(false);
  const ex = exercises[level];
  const drafts = useRef(exercises.map(item => item.starterCss));
  const [code, edit] = useState<string>(() => exercises[0].starterCss);
  const [revision, resetEditor] = useState(0);
  const [message, feedback] = useState("");
  const [open, menu] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pinned = useRef(false);
  const close = () => { clearTimeout(timer.current); menu(false); pinned.current = false; };
  function select(index: number) {
    drafts.current[level] = code;
    setLevel(index); edit(drafts.current[index]); feedback(""); close(); trigger.current?.focus();
  }
  useEffect(() => {
    const timeout = setTimeout(() => {
      const doc = frame.current?.contentDocument;
      if (doc && !renderCode(doc, ex, code)) doc.getElementById("user-style")?.replaceChildren();
    }, 150);
    return () => clearTimeout(timeout);
  }, [code, ex]);
  useEffect(() => {
    function outside(e: PointerEvent) { if (!nav.current?.contains(e.target as Node)) close(); }
    function escape(e: KeyboardEvent) { if (open && e.key === "Escape") { close(); trigger.current?.focus(); } }
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  const editDraft = useCallback((value: string) => {
    edit(value);
    feedback("");
  }, [edit, feedback]);
  function verify() {
    const doc = frame.current?.contentDocument;
    if (!doc?.getElementById("user-style")) return feedback("O preview está carregando.");
    if (!renderCode(doc, ex, code, true)) return feedback("Use o seletor fornecido e propriedades locais de tamanho, cor e forma.");
    if (!matches(doc, ex)) return feedback("Confira as dimensões, a cor e a posição em relação ao alvo.");
    if (!level) { unlock(true); select(1); feedback("Quadrado concluído. Agora crie o retângulo."); }
    else feedback("Parabéns! Você concluiu os dois exercícios.");
  }
  const title = "0" + (level + 1) + " · " + ex.title;
  const source = '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;"><style>html,body{margin:0;height:100%;overflow:hidden}body{display:grid;place-items:center}</style><style id="user-style"></style>' + ex.html;
  return <main><header><div ref={nav} className="nav" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}
    onPointerEnter={e => { clearTimeout(timer.current); if (e.pointerType === "mouse") menu(true); }}
    onPointerLeave={e => { if (e.pointerType === "mouse" && !pinned.current) timer.current = setTimeout(close, 180); }}>
    <button ref={trigger} className="hamb" aria-label="Menu de desafios" aria-expanded={open} aria-controls="levels" onClick={() => { if (pinned.current) close(); else { pinned.current = true; menu(true); } }}>☰</button>
    <nav id="levels" aria-label="Trilha de exercícios" hidden={!open}><strong>Trilha de exercícios</strong>{exercises.map((item,i) => <button key={item.id} aria-current={level === i ? "step" : undefined} disabled={i === 1 && !unlocked} onClick={() => select(i)}>0{i+1} · {item.title}</button>)}
    <button onClick={() => { feedback(ex.hints[0]); close(); trigger.current?.focus(); }}>Mostrar dica</button>
    <button onClick={() => { if (code === ex.starterCss || confirm("Restaurar o CSS inicial deste exercício?")) { edit(ex.starterCss); resetEditor(n => n+1); feedback(""); } close(); trigger.current?.focus(); }}>Reiniciar exercício</button><small>GhostCSS · Pratique CSS preenchendo o alvo. Ctrl/⌘ + Enter verifica. Ctrl/⌘ + Z desfaz. Esc fecha o menu.</small></nav></div>
    <h1>{title}</h1><span className="count">{level+1} / {exercises.length}</span><progress aria-label="Posição na trilha" value={level+1} max={exercises.length}/><button className="verify" onClick={verify}>Verificar</button></header>
    <div className="split"><section onKeyDownCapture={event => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) verify();
      }
    }}><div className="bar"><code>style.css</code><span>{ex.specs[0].value}</span><span><i style={{background:ex.color}}/>{ex.specs[1].value}</span></div>
    <Editor key={level+"-"+revision} initial={code} edit={editDraft}/></section>
    <section><div className="bar"><span>Resultado</span><span>Contorno tracejado = alvo</span></div><div className="canvas"><div className="stage" style={ex.viewport}><iframe key={level} title="Resultado do CSS" sandbox="allow-same-origin" srcDoc={source} ref={frame} onLoad={() => { const d=frame.current?.contentDocument; if(d) renderCode(d,ex,code); }}/><div className="target" style={{width:ex.width,height:ex.height}}/></div><output aria-live="polite">{message}</output></div></section></div></main>;
}
