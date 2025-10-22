import { sendToBackground, type MessageName } from "@plasmohq/messaging"
import { logger } from "@/lib/util/logger"
import { EVENTS, MESSAGES } from "@/lib/util/globals"

export async function activateHandler() {
  // Listen for events that need to be forwarded to background script

  document.addEventListener(EVENTS.INTERCEPTED_REQUEST, (e) => {
    logger.info(`Received data from url: ${JSON.stringify(e)}`)
    const eventData = (<CustomEvent>e).detail
    logger.info(eventData)
  })
  
  document.addEventListener(EVENTS.SEND_TO_BACKGROUND, async (e) => {
    const eventData = (<CustomEvent>e).detail 
    logger.info(`Forwarding to background: ${eventData}`)

    try {
      await sendToBackground({
        name: MESSAGES.FORWARD_REQUEST as MessageName,
        body: eventData
      })
    } catch (error) {
      logger.error(`Failed to send to background: ${error}`)
    }
  })
}
