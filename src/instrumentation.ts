export async function register() {
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.NEXT_PHASE === "phase-production-build" ||
    !process.env.FACEBOOK_PAGE_ACCESS_TOKEN ||
    process.env.FACEBOOK_AUTO_SYNC === "false"
  )
    return;
  const { syncFacebook } = await import("./lib/integrations/facebook-sync");
  const runtime = globalThis as typeof globalThis & {
    facebookTimer?: NodeJS.Timeout;
  };
  if (runtime.facebookTimer) return;
  const check = () => {
    void syncFacebook().catch(() =>
      console.error("Facebook sync storage unavailable"),
    );
  };
  runtime.facebookTimer = setInterval(check, 60000);
  runtime.facebookTimer.unref();
  check();
}
