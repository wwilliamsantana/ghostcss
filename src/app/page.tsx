"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Preview from "../components/preview/Preview";
import { useStore } from "zustand";
import { createProgressStore } from "../features/progress/store";
import dynamic from "next/dynamic";
import { exercises } from "../features/challenges/catalog";
import { matches, renderCode } from "../features/validation/geometry";
const Editor = dynamic(() => import("../components/Editor"), { ssr: false });

export default function Home() {
  const [session] = useState(createProgressStore);
  const { progress, ready, storageError } = useStore(session.store);
  const level = exercises.findIndex(item => item.id === progress.currentId);
  const ex = exercises[level];
  const code = progress.drafts[ex.id] ?? ex.starterCss;
  const edit = session.edit;
  useEffect(() => {
    session.hydrate();
    window.addEventListener("pagehide", session.flush);
    return () => {
      window.removeEventListener("pagehide", session.flush);
      session.flush();
    };
  }, [session]);
  const [revision, resetEditor] = useState(0);
  const [phase, setPhase] = useState<"idle" | "editing" | "validating" | "passed" | "failed" | "error">("idle");
  const version = useRef(0);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const invalidate = useCallback(() => {
    version.current++;
    if (pending.current !== null) clearTimeout(pending.current);
    pending.current = null;
  }, []);
  useEffect(() => invalidate, [invalidate]);
  const [message, feedback] = useState("");
  const [open, menu] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const reference = useRef<HTMLIFrameElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pinned = useRef(false);
  const close = () => { clearTimeout(timer.current); menu(false); pinned.current = false; };
  function select(index: number) {
    invalidate(); setPhase("idle");
    session.select(exercises[index].id);
    feedback(""); close(); trigger.current?.focus();
  }
  useEffect(() => {
    function outside(e: PointerEvent) { if (!nav.current?.contains(e.target as Node)) close(); }
    function escape(e: KeyboardEvent) { if (open && e.key === "Escape") { close(); trigger.current?.focus(); } }
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  const editDraft = useCallback((value: string) => {
    invalidate(); setPhase("editing");
    edit(value);
    feedback("");
  }, [edit, feedback, invalidate, setPhase]);
  function verify() {
    if (pending.current !== null) return;
    const request = version.current;
    setPhase("validating");
    feedback("Verificando o resultado…");
    pending.current = setTimeout(() => {
      if (request !== version.current) return;
      pending.current = null;
      try {
        const doc = frame.current?.contentDocument;
        if (!doc?.getElementById("user-style")) {
          setPhase("error");
          feedback("O preview está indisponível. Tente verificar novamente.");
          return;
        }
        if (!renderCode(doc, ex, code, true)) {
          setPhase("failed");
          feedback("Use o seletor fornecido e propriedades locais de tamanho, cor e forma.");
          return;
        }
        if (!matches(doc, ex, reference.current?.contentDocument)) {
          setPhase("failed");
          feedback("Confira as dimensões, a cor e a posição em relação ao alvo.");
          return;
        }
        setPhase("passed");
        session.complete(ex.id);
        if (level + 1 === exercises.length) {
          feedback("Parabéns! Você concluiu os " + exercises.length + " exercícios.");
          return;
        }
        feedback(ex.order === 1 ? "Quadrado concluído!" : ex.title + ": concluído!");
        pending.current = setTimeout(() => {
          if (request !== version.current) return;
          select(level + 1);
          feedback((ex.order === 1 ? "Quadrado concluído." : ex.title + ": concluído.") + " Próximo desafio: " + exercises[level + 1].title);
        }, 450);
      } catch {
        setPhase("error");
        feedback("Falha ao medir o preview. Seu CSS foi preservado. Tente novamente.");
      }
    }, 32);
  }
  const title = String(ex.order).padStart(2, "0") + " · " + ex.title;
  return <main><header><div ref={nav} className="nav" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}
    onPointerEnter={e => { clearTimeout(timer.current); if (e.pointerType === "mouse") menu(true); }}
    onPointerLeave={e => { if (e.pointerType === "mouse" && !pinned.current && !e.currentTarget.querySelector("nav :focus")) timer.current = setTimeout(close, 180); }}>
    <button ref={trigger} className="hamb" aria-label="Menu de desafios" aria-expanded={open} aria-controls="levels" onClick={() => { if (pinned.current) close(); else { pinned.current = true; menu(true); } }}>☰</button>
    <nav id="levels" aria-label="Trilha de exercícios" hidden={!open}><strong>Trilha de exercícios</strong>{exercises.map((item,i) => <button key={item.id} aria-current={level === i ? "step" : undefined} disabled={i > 0 && !progress.completed.includes(exercises[i-1].id)} onClick={() => select(i)}>{String(item.order).padStart(2,"0")} · {item.title}</button>)}
    <button onClick={() => { feedback(ex.hints[0]); close(); trigger.current?.focus(); }}>Mostrar dica</button>
    <button onClick={() => { if (code === ex.starterCss || confirm("Restaurar o CSS inicial deste exercício?")) { invalidate(); setPhase("idle"); edit(ex.starterCss); session.flush(); resetEditor(n => n+1); feedback(""); } close(); trigger.current?.focus(); }}>Reiniciar exercício</button>
    <button onClick={() => { if (confirm("Apagar todos os rascunhos e o progresso deste navegador?")) { invalidate(); session.reset(); resetEditor(n => n + 1); setPhase("idle"); feedback(""); } close(); trigger.current?.focus(); }}>Apagar todo o progresso</button><small>GhostCSS · Pratique CSS preenchendo o alvo. Ctrl/⌘ + Enter verifica. Ctrl/⌘ + Z desfaz. Esc fecha o menu.</small></nav></div>
    <h1>{title}</h1><span className="count">{level+1} / {exercises.length}</span><progress aria-label="Posição na trilha" value={level+1} max={exercises.length}/><button className="verify" disabled={phase === "validating" || (phase === "passed" && level + 1 < exercises.length)} onClick={verify}>{phase === "validating" ? "Verificando…" : "Verificar"}</button></header>
    <div className="split"><section aria-label="Editor CSS" onKeyDownCapture={event => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) verify();
      }
    }}><div className="bar"><code>style.css</code><span>{ex.specs[0].value}</span><span><i style={{background:ex.color}}/>{ex.specs[1].value}</span></div>
    {ready && <Editor key={level+"-"+revision} initial={code} edit={editDraft}/>}</section>
    <section aria-label="Resultado"><div className="bar"><span>Resultado</span><span>Contorno tracejado = alvo</span></div><div className="canvas">{ex.specs[2] && <p className="brief">{ex.specs[2].value}</p>}<Preview key={ex.id} challenge={ex} code={code} frame={frame} reference={reference}/><output data-state={phase} aria-live="polite">{[message, storageError && "Armazenamento indisponível. Alterações mantidas nesta página."].filter(Boolean).join(" ")}</output></div></section></div></main>;
}
