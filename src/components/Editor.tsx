"use client";
import { useEffect, useRef } from "react";
import { EditorView, lineNumbers, keymap, drawSelection } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { css } from "@codemirror/lang-css";
import { syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { defaultKeymap, history, historyKeymap, redo } from "@codemirror/commands";

export default function Editor({ initial, edit }: { initial: string; edit: (s: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const seed = useRef(initial);
  useEffect(() => {
    if (!host.current) return;
    const view = new EditorView({ parent: host.current, state: EditorState.create({
      doc: seed.current, selection: { anchor: seed.current.indexOf("\n") + 1 },
      extensions: [css(), lineNumbers(), history(), drawSelection(), keymap.of([{ key: "Mod-Shift-z", run: redo }, ...historyKeymap, ...defaultKeymap]),
        EditorView.contentAttributes.of({ "aria-label": "Editor CSS", spellcheck: "false", "aria-multiline": "true", "aria-keyshortcuts": "Control+Enter Meta+Enter" }),
        syntaxHighlighting(HighlightStyle.define([{ tag: [tags.className, tags.propertyName], color: "#c4b5fd" }, {tag: [tags.number,tags.unit], color:"#a7d7df"}])),
        EditorView.updateListener.of(update => { if (update.docChanged) edit(update.state.doc.toString()); })]
    }) });
    return () => view.destroy();
  }, [edit]);
  return <div ref={host} className="editor" />;
}
