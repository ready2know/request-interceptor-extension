import type { InterceptedData } from "~src/types/interceptor";
import { getServerConfig } from "~src/config/server";

export async function sendToServer(data: InterceptedData): Promise<boolean> {
  try {
    const config = await getServerConfig();
    
    if (!config.enabled) {
      console.log('[Interceptor] Server sending is disabled');
      return false;
    }

    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      console.error('[Interceptor] Failed to send data to server:', response.statusText);
      return false;
    }

    console.log('[Interceptor] Successfully sent data to server');
    return true;
  } catch (error) {
    console.error('[Interceptor] Error sending data to server:', error);
    return false;
  }
}

