import { executeInjection } from "@/lib/handlers/injectionHandler"
import { INJECTION_DOMAINS } from "@/lib/util/globals"
import { logger } from "@/lib/util/logger"

// Check whether new version is installed
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    logger.info(`First install, enjoy the extension!`)
  } else if (details.reason === "update") {
    const thisVersion = chrome.runtime.getManifest().version
    logger.info(
      `Updated from version ${details.previousVersion} to ${thisVersion}!`
    )
  }
})

// prevent spamming the same URL
const injectedTabs: Record<number, { hostname: string; time: number }> = {}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  logger.debug(
    `Tab updated: ${JSON.stringify(changeInfo)}, ${JSON.stringify(tab)}`
  )
  if (!tab.url) {
    return
  }

  if (tab.status === "loading" || !tab.title) {
    return
  }

  // Handle script injection for supported trading sites
  if (INJECTION_DOMAINS.some((domain) => tab.url.includes(domain))) {
    const hostname = new URL(tab.url).hostname

    if (
      !injectedTabs[tabId] ||
      injectedTabs[tabId].hostname !== hostname ||
      Date.now() - injectedTabs[tabId].time > 1000
    ) {
      let delay = 0
      switch (hostname) {
        case "bitskins.com":
          delay = 1000
          break
        case "csfloat.com":
          delay = 200
          break
      }

      setTimeout(() => {
        executeInjection(tabId, tab.url!)
      }, delay)
      injectedTabs[tabId] = { hostname, time: Date.now() }
    }
  }
})

chrome.tabs.onRemoved.addListener((tabId) => {
  delete injectedTabs[tabId]
})
