import { Storage } from "@plasmohq/storage";
import type { ServerConfig } from "~src/types/interceptor";

const storage = new Storage();

export const DEFAULT_SERVER_CONFIG: ServerConfig = {
  endpoint: "http://localhost:3000/api/intercepted-requests",
  enabled: true
};

export async function getServerConfig(): Promise<ServerConfig> {
  const config = await storage.get<ServerConfig>("serverConfig");
  return config || DEFAULT_SERVER_CONFIG;
}

export async function setServerConfig(config: ServerConfig): Promise<void> {
  await storage.set("serverConfig", config);
}

