export function addScript() {
  let loadNumber = 0;

  /**
   * Intercept XMLHttpRequests to get data from the requests.
   * Older frameworks and libraries use XMLHttpRequests to fetch data.
   */
  function xmlHttpRequestIntercept() {
    // Check if we've already intercepted XMLHttpRequest
    if ((window as any).__Interceptor_XMLHttpRequest_Intercepted) {
      return;
    }

    const open = window.XMLHttpRequest.prototype.open;
    console.log("[Interceptor] Activating HttpRequest Intercept...");

    window.XMLHttpRequest.prototype.open = function () {
      (<XMLHttpRequest>this).addEventListener("load", (e) => {
        const target = <XMLHttpRequest>e.currentTarget;
        const targetUrl = new URL(target.responseURL);

        if (!targetUrl.hostname.includes(location.hostname)) {
          // console.log('[Interceptor] Ignoring HTTP request to: ' + target.responseURL);
          return;
        }
        if (
          [".js", ".css", ".svg", ".proto"].some((ext) =>
            targetUrl.pathname.endsWith(ext)
          )
        ) {
          return;
        }

        const reponseHeaders = target.getAllResponseHeaders().split("\r\n");

        function parseJSON(text: string): undefined | any {
          try {
            return JSON.parse(text);
          } catch (_) {
            console.log(
              `[Interceptor] Failed to parse JSON for ${target.responseURL} : ${text}`
            );
            return {
              text: text,
            };
          }
        }

        // request finished loading
        if (target.readyState === 4) {
          const requestData = {
            status: target.status,
            url: target.responseURL,
            headers: reponseHeaders,
            data: parseJSON(target.responseText),
          };

          document.dispatchEvent(
            new CustomEvent("Interceptor_INTERCEPTED_REQUEST", {
              detail: requestData,
            })
          );

          // Send to background script for external forwarding
          document.dispatchEvent(
            new CustomEvent("Interceptor_SEND_TO_BACKGROUND", {
              detail: {
                type: "interceptedRequest",
                data: {
                  url: target.responseURL,
                  status: target.status,
                  data: parseJSON(target.responseText),
                },
              },
            })
          );

          // dispatch again on first page load
          if (loadNumber++ === 0) {
            setTimeout(() => {
              document.dispatchEvent(
                new CustomEvent("Interceptor_INTERCEPTED_REQUEST", {
                  detail: requestData,
                })
              );
              document.dispatchEvent(
                new CustomEvent("Interceptor_SEND_TO_BACKGROUND", {
                  detail: {
                    type: "interceptedRequest",
                    data: {
                      url: target.responseURL,
                      status: target.status,
                      data: parseJSON(target.responseText),
                    },
                  },
                })
              );
            }, 500);
          }
        }
      });

      return open.apply(this, arguments);
    };

    // Mark as intercepted
    (window as any).__Interceptor_XMLHttpRequest_Intercepted = true;
  }

  /**
   * Some sites use the modern fetch API instead of XMLHttpRequest,
   * so we need to intercept fetch requests as well.
   */
  function fetchIntercept() {
    // Check if we've already intercepted fetch
    if ((window as any).__Interceptor_Fetch_Intercepted) {
      return;
    }

    const originalFetch = window.fetch;
    console.log("[Interceptor] Activating Fetch Intercept...");

    window.fetch = async function (...args) {
      const response = await originalFetch.apply(this, args);
      const url = response.url;
      const targetUrl = new URL(url);

      if (!targetUrl.hostname.includes(location.hostname)) {
        return response;
      }
      if (
        [".js", ".css", ".svg", ".proto"].some((ext) =>
          targetUrl.pathname.endsWith(ext)
        )
      ) {
        return response;
      }

      // Clone the response to be able to read its body multiple times
      const clone = response.clone();
      try {
        const data = await clone.json();
        const requestData = {
          status: response.status,
          url: url,
          headers: Array.from(response.headers.entries()),
          data: data,
        };

        document.dispatchEvent(
          new CustomEvent("Interceptor_INTERCEPTED_REQUEST", {
            detail: requestData,
          })
        );

        // Send to background script for external forwarding
        document.dispatchEvent(
          new CustomEvent("Interceptor_SEND_TO_BACKGROUND", {
            detail: {
              data: {
                status: requestData.status,
                url: requestData.url,
                data: requestData.data,
              },
            },
          })
        );
      } catch (_) {
        console.log(`[Interceptor] Failed to parse JSON for ${url}`);
      }

      return response;
    };

    // Mark as intercepted
    (window as any).__Interceptor_Fetch_Intercepted = true;
  }

  if (location.hostname === "gamerpay.gg") {
    return;
  }

  xmlHttpRequestIntercept();
  fetchIntercept();
}
