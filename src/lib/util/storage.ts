import { Storage } from "@plasmohq/storage"

export type LogEntry = {
  id: string
  timestamp: number
  url: string
  status: number
  forwarded: boolean
  skipped: boolean
  forwardError?: string
  data?: unknown
}

const storage = new Storage()

export async function getHost(): Promise<string> {
  return (await storage.get<string>("host")) ?? ""
}

export async function getApiKey(): Promise<string> {
  return (await storage.get<string>("apiKey")) ?? ""
}

export async function appendLogEntry(entry: LogEntry): Promise<void> {
  const current = (await storage.get<LogEntry[]>("requestLog")) ?? []
  await storage.set("requestLog", [entry, ...current].slice(0, 1000))
}

export async function clearRequestLog(): Promise<void> {
  await storage.set("requestLog", [])
}
