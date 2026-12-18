import { greet, login } from "./main.ts";
import { strict as assert } from "node:assert";

Deno.test("login accepts only the demo credentials", () => {
  assert.equal(login("admin", "password"), true);
  assert.equal(login("admin", "wrong"), false);
  assert.equal(login("wrong", "password"), false);
});

Deno.test("greet includes the username", () => {
  assert.equal(greet("admin"), "Hello admin");
});
