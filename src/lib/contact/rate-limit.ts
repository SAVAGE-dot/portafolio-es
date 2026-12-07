/**
 * Sliding-window limiter kept in memory. The deployment target is a single
 * VPS container (see the roadmap), so one process owns the counters. A
 * multi-instance deployment would need a shared store instead.
 */
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(private readonly now: () => number = Date.now) {}

  /** Records a hit and returns whether it is within `limit` per `windowMs`. */
  take(key: string, limit: number, windowMs: number) {
    const current = this.now();
    const recent = (this.hits.get(key) ?? []).filter(
      (time) => current - time < windowMs,
    );
    if (recent.length >= limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(current);
    this.hits.set(key, recent);
    this.prune(windowMs, current);
    return true;
  }

  /** Looks without recording, for checks that must not consume a slot. */
  peek(key: string, limit: number, windowMs: number) {
    const current = this.now();
    const recent = (this.hits.get(key) ?? []).filter(
      (time) => current - time < windowMs,
    );
    return recent.length < limit;
  }

  private prune(windowMs: number, current: number) {
    if (this.hits.size < 2000) {
      return;
    }
    for (const [key, times] of this.hits) {
      if (times.every((time) => current - time >= windowMs)) {
        this.hits.delete(key);
      }
    }
    // Hard cap: even a flood of distinct keys cannot grow memory without bound.
    for (const key of this.hits.keys()) {
      if (this.hits.size <= 5000) {
        break;
      }
      this.hits.delete(key);
    }
  }
}

export const contactLimiter = new RateLimiter();

export const contactRates = {
  /** Every non-spam attempt, valid or not. */
  attempt: { limit: 20, windowMs: 10 * 60 * 1000 },
  /** Messages actually sent, per visitor. */
  send: { limit: 3, windowMs: 60 * 60 * 1000 },
  /** Messages actually sent, in total, to protect the mail quota. */
  daily: { limit: 60, windowMs: 24 * 60 * 60 * 1000 },
} as const;
