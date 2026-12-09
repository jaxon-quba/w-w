/**
 * The payment pages run their own security check. Before one of them opens,
 * make sure the Turnstile site key has arrived (see `ensurePublicConfig`).
 * The forms on the other pages do the same just before they send.
 */
export default defineNuxtPlugin(() => {
  const router = useRouter()
  const isPaymentPath = (path: string) => path === '/pay' || path.startsWith('/payment')

  router.beforeEach(async (to) => {
    if (isPaymentPath(to.path)) await ensurePublicConfig()
  })
})
