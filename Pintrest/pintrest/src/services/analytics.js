import ReactGA from 'react-ga4'

// The measurement ID is intentionally supplied by the build environment so the
// application can run without analytics credentials during local development.
export const GA4_MEASUREMENT_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID || ''

export function initializeAnalytics() {
  // Do not initialize the third-party SDK when analytics is disabled.
  if (!GA4_MEASUREMENT_ID) return false

  // Page views are sent explicitly by the router so client-side navigation is
  // tracked once per route instead of relying on the browser's initial load.
  ReactGA.initialize(GA4_MEASUREMENT_ID, {
    gtagOptions: { send_page_view: false },
  })
  return true
}

export function trackPageView(path) {
  // A missing measurement ID makes this a no-op and keeps development private.
  if (!GA4_MEASUREMENT_ID) return
  ReactGA.send({ hitType: 'pageview', page: path })
}

export function trackAgentWorkflowStarted(includeAudio) {
  // Record only the input mode needed for product analysis; media contents and
  // user instructions are deliberately excluded from analytics payloads.
  if (!GA4_MEASUREMENT_ID) return
  ReactGA.event('agent_workflow_started', {
    input_mode: includeAudio ? 'audio_or_combined' : 'written',
  })
}

function getGaValue(field) {
  // gtag exposes identifiers asynchronously, so resolve with an empty value if
  // the SDK does not respond quickly enough for the API request.
  return new Promise((resolve) => {
    let settled = false
    const timeout = window.setTimeout(() => {
      if (settled) return
      settled = true
      resolve('')
    }, 500)

    try {
      // Reading identifiers allows the backend event to be associated with the
      // same browser session without sending authentication or image data.
      ReactGA.gtag('get', GA4_MEASUREMENT_ID, field, (value) => {
        if (settled) return
        settled = true
        window.clearTimeout(timeout)
        resolve(
          typeof value === 'string' || typeof value === 'number'
            ? String(value)
            : '',
        )
      })
    } catch {
      window.clearTimeout(timeout)
      resolve('')
    }
  })
}

export async function getGaRequestHeaders() {
  // These optional headers let the backend connect a server-side event to the
  // browser's GA4 session while remaining absent when analytics is disabled.
  if (!GA4_MEASUREMENT_ID) return {}

  const [clientId, sessionId] = await Promise.all([
    getGaValue('client_id'),
    getGaValue('session_id'),
  ])
  return {
    ...(clientId ? { 'X-GA-Client-Id': clientId } : {}),
    ...(sessionId ? { 'X-GA-Session-Id': sessionId } : {}),
  }
}
// Records frontend page views and user interaction events through the analytics provider.
