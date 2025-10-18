import type { PlasmoMessaging } from "@plasmohq/messaging"

export interface FetchBalanceRequest {
  url: string
  method?: 'GET' | 'HEAD' | 'POST'
  headers?: Record<string, string>
  credentials?: RequestCredentials
}

export interface FetchBalanceResponse {
  success: boolean
  data?: any
  error?: string
  status?: number
}

const handler: PlasmoMessaging.MessageHandler<FetchBalanceRequest, FetchBalanceResponse> = async (req, res) => {
  console.log('🔄 Background fetch-balance handler called with:', req.body)
  
  try {
    const { url, method = 'GET', headers = {}, credentials = 'omit' } = req.body

    const response = await fetch(url, {
      method,
      credentials,
      headers: {
        'Accept': 'application/json',
        ...headers
      }
    })

    if (!response.ok) {
      res.send({
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        status: response.status
      })
      return
    }

    // For HEAD requests, we only need the status and headers
    if (method === 'HEAD') {
      res.send({
        success: true,
        data: null,
        status: response.status
      })
      return
    }

    const data = await response.json()
    
    res.send({
      success: true,
      data,
      status: response.status
    })

  } catch (error) {
    res.send({
      success: false,
      error: error.message || 'Unknown error occurred'
    })
  }
}

export default handler
