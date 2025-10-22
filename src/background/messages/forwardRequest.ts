import { logger } from "@/lib/util/logger"

import type { PlasmoMessaging } from "@plasmohq/messaging"

export type ForwardRequestBody = {
  type: string
  data: {
    status: number
    url: string
    data: any
  }
}

export type ForwardRequestResponse = {
  success: boolean
  error?: string
}

const ALLOWED_URLS = [
  "csfloat.com/api/v1/listings",
  "cs.money/2.0/market/sell-orders"
]

const handler: PlasmoMessaging.MessageHandler<
  ForwardRequestBody,
  ForwardRequestResponse
> = async (req, res) => {
  logger.debug(`Background received request to forward: ${JSON.stringify(req.body)}`)

  if (!ALLOWED_URLS.some((url) => req.body?.data.url.includes(url))) {
    res.send({
      success: false,
      error: "Not an allowed URL"
    })
    return
  }

  if (!req.body) {
    res.send({
      success: false,
      error: "No request body provided"
    })
    return
  }

  try {
    const PARSING_SERVER = process.env.PLASMO_PUBLIC_PARSING_SERVER

    logger.info(`Forwarding request to ${PARSING_SERVER}`)
    const requestBody = {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(req.body.data)
    }
    logger.info(`Request body: ${JSON.stringify(requestBody)}`)
  

    const response = await fetch(`${PARSING_SERVER}/api/intercepted-request`, requestBody)

    if (response.ok) {
      logger.debug("Successfully forwarded request to parsing server")
      res.send({
        success: true
      })
    } else {
      logger.error(
        `Failed to forward request: ${response.status}, ${response.statusText}`
      )
      res.send({
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`
      })
    }
  } catch (error) {
    logger.error(`Error forwarding request to parsing server: ${error}`)
    res.send({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    })
  }
}

export default handler
