import type { PlasmoMessaging } from "@plasmohq/messaging";

// This handler processes intercepted response bodies from content scripts
const handler: PlasmoMessaging.MessageHandler = async (req, res) => {
  const { data } = req.body;
  
  if (data && data.url && data.body) {
    console.log(`[Interceptor] Received response body for: ${data.url}`);
    console.log('[Interceptor] Response data:', {
      url: data.url,
      status: data.status,
      bodyType: typeof data.body,
      bodySize: JSON.stringify(data.body).length
    });
    
    // You can process or store the response body here
    // For now, we just log it
    res.send({
      success: true,
      message: 'Response body received'
    });
  } else {
    res.send({
      success: false,
      message: 'Invalid data format'
    });
  }
};

export default handler;

