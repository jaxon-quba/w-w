import { getRazorpayCredentials } from '../utils/razorpay'
import { isAllowedWebhookUrl } from '../utils/inquiry/deliver'
import { safeEqual } from '../utils/inquiry/reference'
import { getInquirySettings, readSetting } from '../utils/inquiry/settings'

/**
 * GET /api/health
 *
 * Says whether the site's server side is up and which features are switched
 * on. It never returns a value, only yes or no. The feature list is shown on
 * staging and development builds; on production it needs the header
 * `x-health-token` to match the HEALTH_TOKEN setting.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const settings = getInquirySettings(event)

  const base = {
    ok: true,
    service: 'ybxlabs-website',
    environment: config.public.siteEnv,
    time: new Date().toISOString(),
  }

  const token = readSetting(event, 'HEALTH_TOKEN')
  const given = getRequestHeader(event, 'x-health-token')
  const allowed = config.public.siteEnv !== 'production'
    || (token !== undefined && given !== undefined && await safeEqual(given, token))
  if (!allowed) return base

  let razorpay = false
  try {
    const credentials = getRazorpayCredentials(config)
    razorpay = !!credentials.keyId && !!credentials.keySecret
  }
  catch {
    razorpay = false
  }

  return {
    ...base,
    features: {
      inquiries: {
        store: settings.database ? 'd1' : settings.devFileStore ? 'file' : 'none',
        email: !!settings.resendApiKey,
        webhook: !!settings.webhookUrl && isAllowedWebhookUrl(settings.webhookUrl),
        webhookSigned: !!settings.webhookSecret,
        rateLimit: settings.rateLimiter ? 'binding' : 'memory',
        turnstile: !!settings.turnstileSecret,
      },
      payments: {
        razorpay,
        phonepe: !!config.phonepeClientId && !!config.phonepeApiKey,
        zoho: !!config.zohoAccountId && !!config.zohoApiKey,
      },
    },
  }
})
