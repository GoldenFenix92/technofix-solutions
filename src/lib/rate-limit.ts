const rateLimit = new Map<string, { count: number; timestamp: number }>();

export function checkRateLimit(key: string, limit = 20, windowMs = 60000) {
  const now = Date.now();
  const record = rateLimit.get(key);

  if (!record || now - record.timestamp > windowMs) {
    rateLimit.set(key, { count: 1, timestamp: now });
    return { allowed: true };
  }

  if (record.count >= limit) {
    return { allowed: false };
  }

  record.count++;
  return { allowed: true };
}
