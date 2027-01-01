const { Pool } = require("pg");
const { createApp } = require("./app");

const db = new Pool();

async function main() {
  await db.query("CREATE TABLE IF NOT EXISTS items (id SERIAL PRIMARY KEY, name TEXT NOT NULL)");
  const server = createApp(db).listen(3000, () => console.log("api on :3000"));
  process.on("SIGTERM", () => server.close(() => db.end()));
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
