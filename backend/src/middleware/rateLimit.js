const attempts = new Map();

export const createRateLimiter = ({ limit, windowMs }) => {
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || "unknown";
    let entry = attempts.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      attempts.set(key, entry);
    }

    if (entry.count >= limit) {
      res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res
        .status(429)
        .json({ error: "Слишком много попыток. Попробуйте позже." });
    }

    entry.count += 1;
    if (attempts.size > 1000) {
      for (const [address, value] of attempts) {
        if (value.resetAt <= now) attempts.delete(address);
      }
    }
    next();
  };
};
