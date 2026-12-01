export type LimiterConfig = {
  dailyCap?: number;
  minIntervalMs?: number;
};

export type LimiterFailure = { status: number; error: string };

export function createLimiter(config: LimiterConfig = {}) {
  const dailyCap = Number(config.dailyCap ?? process.env.KIDCLAW_PROXY_DAILY_CAP ?? 200);
  const minIntervalMs = Number(
    config.minIntervalMs ?? process.env.KIDCLAW_PROXY_REQUEST_MIN_INTERVAL_MS ?? 800,
  );
  let count = 0;
  let lastRequestAt = 0;
  let countDay = new Date().toISOString().slice(0, 10);

  function rollover() {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== countDay) {
      countDay = today;
      count = 0;
    }
  }

  return {
    take(): LimiterFailure | null {
      rollover();
      if (count >= dailyCap) {
        return { status: 429, error: 'Daily KidClaw AI cap reached' };
      }
      const now = Date.now();
      if (now - lastRequestAt < minIntervalMs) {
        return { status: 429, error: 'Please wait before asking again' };
      }
      lastRequestAt = now;
      count += 1;
      return null;
    },
    stats() {
      rollover();
      return { count, dailyCap, minIntervalMs, day: countDay };
    },
  };
}
