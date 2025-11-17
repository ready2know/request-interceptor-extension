import { activateHandler } from "@/lib/handlers/eventHandler"
import { INJECTION_DOMAINS } from "@/lib/util/globals"
import { logger } from "@/lib/util/logger"
import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["*://*.csfloat.com/*", "*://*.cs.money/*", "*://*.buff.163.com/*", "*://*.aim.market/*"],
  run_at: "document_end"
}

async function init() {
  logger.debug("Initializing content script")
  activateHandler()
}

init()
