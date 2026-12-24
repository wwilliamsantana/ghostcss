import { expect, test } from "vitest";
import { restore } from "../features/progress/store";

test.each(["{", "null", '{"catalogVersion":2}', '{"completed":false}'])("recupera progresso inválido %s", raw => {
  expect(restore(raw)).toEqual(restore(null));
});
test("descarta conclusão fora de ordem e bloqueia o nível seguinte", () => {
  expect(restore(JSON.stringify({catalogVersion:1,currentId:"rectangle",completed:["rectangle"],drafts:{square:"",rectangle:"x"}})))
    .toEqual({catalogVersion:1,currentId:"square",completed:[],drafts:{square:""}});
});
