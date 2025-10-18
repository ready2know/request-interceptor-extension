export interface InterceptedRequest {
  id: string;
  url: string;
  method: string;
  timestamp: number;
  marketplace: 'csfloat' | 'csmoney' | 'buff163';
  requestHeaders?: chrome.webRequest.HttpHeader[];
  requestBody?: any;
}

export interface InterceptedResponse {
  id: string;
  url: string;
  statusCode: number;
  timestamp: number;
  marketplace: 'csfloat' | 'csmoney' | 'buff163';
  responseHeaders?: chrome.webRequest.HttpHeader[];
  responseBody?: any;
}

export interface InterceptedData {
  request: InterceptedRequest;
  response?: InterceptedResponse;
}

export interface ServerConfig {
  endpoint: string;
  enabled: boolean;
}

