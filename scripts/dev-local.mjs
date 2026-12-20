import { spawn } from "node:child_process";

const pb = spawn(
  "pocketbase",
  [
    "serve",
    "--dir=./pocketbase/pb_data",
    "--migrationsDir=./pocketbase/pb_migrations",
    "--hooksDir=./pocketbase/pb_hooks",
    "--http=localhost:8090",
  ],
  { stdio: "inherit" }
);

const next = spawn("npx", ["next", "dev"], {
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_POCKETBASE_URL: "http://localhost:8090",
    PB_TYPEGEN_URL: "http://localhost:8090",
  },
});

const shutdown = (signal) => {
  if (!pb.killed) pb.kill(signal);
  if (!next.killed) next.kill(signal);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

pb.on("exit", (code) => {
  if (!next.killed) next.kill("SIGTERM");
  process.exit(code ?? 0);
});

next.on("exit", (code) => {
  if (!pb.killed) pb.kill("SIGTERM");
  process.exit(code ?? 0);
});
