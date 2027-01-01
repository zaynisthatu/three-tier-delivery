const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../app");

async function call(db, path, options) {
  const server = createApp(db).listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
}
const ok = { query: async () => ({ rows: [{ id: 1, name: "a" }] }) };
const down = { query: async () => { throw new Error("db down"); } };
const post = (body) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

test("liveness does not depend on the database", async () => {
  assert.strictEqual((await call(down, "/healthz")).status, 200);
});
test("readiness fails when the database is down", async () => {
  assert.strictEqual((await call(down, "/readyz")).status, 503);
});
test("lists items", async () => {
  assert.deepStrictEqual((await call(ok, "/api/items")).body, [{ id: 1, name: "a" }]);
});
test("creates an item", async () => {
  assert.strictEqual((await call(ok, "/api/items", post({ name: "a" }))).status, 201);
});
test("rejects an empty name", async () => {
  assert.strictEqual((await call(ok, "/api/items", post({ name: "  " }))).status, 400);
});
test("hides internal errors", async () => {
  assert.deepStrictEqual((await call(down, "/api/items")).body, { error: "internal error" });
});
