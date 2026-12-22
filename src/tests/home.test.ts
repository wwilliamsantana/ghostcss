import { expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";
test("apresenta o nome do projeto", () => {
  expect(renderToStaticMarkup(Home())).toContain("<h1>GhostCSS</h1>");
});
