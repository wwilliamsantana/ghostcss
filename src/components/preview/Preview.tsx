"use client";

import { useEffect, type RefObject } from "react";
import type { Challenge } from "../../features/challenges/schema";
import { renderCode } from "../../features/validation/geometry";

type Props = {
  challenge: Challenge;
  code: string;
  frame: RefObject<HTMLIFrameElement | null>;
};

function applyDraft(doc: Document | null | undefined, challenge: Challenge, code: string) {
  if (doc && !renderCode(doc, challenge, code)) {
    doc.getElementById("user-style")?.replaceChildren();
  }
}

export default function Preview({ challenge, code, frame }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => applyDraft(frame.current?.contentDocument, challenge, code), 150);
    return () => clearTimeout(timer);
  }, [challenge, code, frame]);

  const source = [
    "<!doctype html>",
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`,
    "<style>html,body{margin:0;height:100%;overflow:hidden}body{display:grid;place-items:center;font:16px Arial,sans-serif}</style>",
    '<style id="user-style"></style>',
    challenge.html,
  ].join("");

  return (
    <div className="stage" style={challenge.viewport}>
      <iframe
        title="Resultado do CSS"
        sandbox="allow-same-origin"
        srcDoc={source}
        ref={frame}
        onLoad={event => applyDraft(event.currentTarget.contentDocument, challenge, code)}
      />
      <div className="target" aria-hidden="true" style={{ width: challenge.width, height: challenge.height }} />
    </div>
  );
}
