"use client";

import { useEffect, useState, type RefObject } from "react";
import type { Challenge } from "../../features/challenges/schema";
import { renderCode } from "../../features/validation/geometry";

type Props = {
  challenge: Challenge;
  code: string;
  reference: RefObject<HTMLIFrameElement | null>;
  frame: RefObject<HTMLIFrameElement | null>;
};

function applyDraft(doc: Document | null | undefined, challenge: Challenge, code: string) {
  if (doc && !renderCode(doc, challenge, code)) {
    doc.getElementById("user-style")?.replaceChildren();
  }
}

export default function Preview({ challenge, code, frame, reference }: Props) {
  const [outlines, setOutlines] = useState<{left:number;top:number;width:number;height:number;borderRadius:string;transform:string}[]>([]);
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
        tabIndex={-1}
        sandbox="allow-same-origin"
        srcDoc={source}
        ref={frame}
        onLoad={event => applyDraft(event.currentTarget.contentDocument, challenge, code)}
      />
      {challenge.useReference ? <>
        <iframe ref={reference} title="Referência de medição" aria-hidden="true" tabIndex={-1}
          style={{opacity:0,pointerEvents:"none"}} sandbox="allow-same-origin" srcDoc={source}
          onLoad={event => {
            const doc = event.currentTarget.contentDocument;
            if (!doc || !renderCode(doc, challenge, challenge.solutionCss)) return;
            setOutlines(Array.from(doc.body.querySelectorAll("*"), el => {
              const {x:left,y:top,width,height} = el.getBoundingClientRect();
              const style = doc.defaultView!.getComputedStyle(el);
              if (challenge.id === "diamond") return {
                left:(challenge.viewport.width-challenge.width)/2,top:(challenge.viewport.height-challenge.height)/2,
                width:challenge.width,height:challenge.height,borderRadius:style.borderRadius,transform:style.transform,
              };
              return {left,top,width,height,borderRadius:style.borderRadius,transform:"none"};
            }));
          }}/>
        {outlines.map((box,i) => <div key={i} className="target" aria-hidden="true" style={box}/>)}
      </> : <div className="target" aria-hidden="true" style={{ width: challenge.width, height: challenge.height }} />}
    </div>
  );
}
