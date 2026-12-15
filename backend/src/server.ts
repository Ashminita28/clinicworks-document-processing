import { createApp } from "./app";
import { createDatabase } from "./config/database";
import config from "./config/env";
import { SHUTDOWN_TIMEOUT_MS } from "./constants/serverConstants";

const startServer = (): void => {
  const database = createDatabase(config.database);
  const app = createApp(config, database);

  const server = app.listen(config.port, () => console.log(`Web app running on http://localhost:${config.port}`));

  const shutdown = (signal: string): void => {
    console.log(`${signal} received, shutting down`);
    server.close(() => {
      database.close().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
};

startServer();
