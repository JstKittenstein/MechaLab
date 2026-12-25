import { expect, it } from "vitest";
import { messages } from "./index";

const keys = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${p}${k}.`) : [p + k]));

it("ID and EN have the same keys", () => {
  expect(keys(messages.id).sort()).toEqual(keys(messages.en).sort());
});
