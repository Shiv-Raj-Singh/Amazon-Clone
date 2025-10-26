const redis = require("redis");

// Redis configuration
const redisConfig = {
  username: process.env.REDIS_USERNAME || "default",
  password: process.env.REDIS_PASSWORD || null,
  database: Number(process.env.REDIS_DB) || 0,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  retryDelayOnFailover: 100,

  // Socket configuration (handles host, port, and TLS)
  socket: {
    host: process.env.REDIS_HOST || "localhost",
    port: Number(process.env.REDIS_PORT) || 6379,
    tls: process.env.REDIS_TLS === "true", // Enable TLS for Redis Cloud
  },
};

// Create Redis client
const redisClient = redis.createClient(redisConfig);

// Redis connection events
redisClient.on("connect", () => {
  console.log("🔗 Redis client connected");
});

redisClient.on("ready", () => {
  console.log("✅ Redis client ready");
});

redisClient.on("error", (err) => {
  console.error("❌ Redis client error:", err);
});

redisClient.on("end", () => {
  console.log("🔌 Redis client disconnected");
});

// Redis helper class
class RedisHelper {
  // Set key-value with expiration
  static async set(key, value, ttl = null) {
    try {
      const serializedValue = JSON.stringify(value);
      if (ttl) {
        await redisClient.set(key, serializedValue, { EX: ttl });
      } else {
        await redisClient.set(key, serializedValue);
      }
      return true;
    } catch (error) {
      console.error("Redis set error:", error);
      return false;
    }
  }

  // Get value by key
  static async get(key) {
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Redis get error:", error);
      return null;
    }
  }

  // Delete key
  static async del(key) {
    try {
      await redisClient.del(key);
      return true;
    } catch (error) {
      console.error("Redis delete error:", error);
      return false;
    }
  }

  // Check if key exists
  static async exists(key) {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      console.error("Redis exists error:", error);
      return false;
    }
  }

  // Set expiration for key
  static async expire(key, ttl) {
    try {
      await redisClient.expire(key, ttl);
      return true;
    } catch (error) {
      console.error("Redis expire error:", error);
      return false;
    }
  }

  // Get TTL for key
  static async ttl(key) {
    try {
      return await redisClient.ttl(key);
    } catch (error) {
      console.error("Redis TTL error:", error);
      return -1;
    }
  }

  // Increment counter
  static async incr(key) {
    try {
      return await redisClient.incr(key);
    } catch (error) {
      console.error("Redis incr error:", error);
      return null;
    }
  }

  // Decrement counter
  static async decr(key) {
    try {
      return await redisClient.decr(key);
    } catch (error) {
      console.error("Redis decr error:", error);
      return null;
    }
  }

  // Set hash field
  static async hset(key, field, value) {
    try {
      const serializedValue = JSON.stringify(value);
      await redisClient.hset(key, field, serializedValue);
      return true;
    } catch (error) {
      console.error("Redis hset error:", error);
      return false;
    }
  }

  // Get hash field
  static async hget(key, field) {
    try {
      const value = await redisClient.hget(key, field);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Redis hget error:", error);
      return null;
    }
  }

  // Get all hash fields
  static async hgetall(key) {
    try {
      const hash = await redisClient.hgetall(key);
      const result = {};
      for (const [field, value] of Object.entries(hash)) {
        result[field] = JSON.parse(value);
      }
      return result;
    } catch (error) {
      console.error("Redis hgetall error:", error);
      return {};
    }
  }

  // Delete hash field
  static async hdel(key, field) {
    try {
      await redisClient.hdel(key, field);
      return true;
    } catch (error) {
      console.error("Redis hdel error:", error);
      return false;
    }
  }

  // Add to set
  static async sadd(key, member) {
    try {
      await redisClient.sadd(key, member);
      return true;
    } catch (error) {
      console.error("Redis sadd error:", error);
      return false;
    }
  }

  // Remove from set
  static async srem(key, member) {
    try {
      await redisClient.srem(key, member);
      return true;
    } catch (error) {
      console.error("Redis srem error:", error);
      return false;
    }
  }

  // Get set members
  static async smembers(key) {
    try {
      return await redisClient.smembers(key);
    } catch (error) {
      console.error("Redis smembers error:", error);
      return [];
    }
  }

  // Check if member exists in set
  static async sismember(key, member) {
    try {
      const result = await redisClient.sismember(key, member);
      return result === 1;
    } catch (error) {
      console.error("Redis sismember error:", error);
      return false;
    }
  }

  // List operations
  static async lpush(key, value) {
    try {
      const serializedValue = JSON.stringify(value);
      await redisClient.lpush(key, serializedValue);
      return true;
    } catch (error) {
      console.error("Redis lpush error:", error);
      return false;
    }
  }

  static async rpush(key, value) {
    try {
      const serializedValue = JSON.stringify(value);
      await redisClient.rpush(key, serializedValue);
      return true;
    } catch (error) {
      console.error("Redis rpush error:", error);
      return false;
    }
  }

  static async lpop(key) {
    try {
      const value = await redisClient.lpop(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Redis lpop error:", error);
      return null;
    }
  }

  static async rpop(key) {
    try {
      const value = await redisClient.rpop(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Redis rpop error:", error);
      return null;
    }
  }

  static async lrange(key, start, stop) {
    try {
      const values = await redisClient.lrange(key, start, stop);
      return values.map((value) => JSON.parse(value));
    } catch (error) {
      console.error("Redis lrange error:", error);
      return [];
    }
  }

  // Clear all data (use with caution)
  static async flushall() {
    try {
      await redisClient.flushall();
      return true;
    } catch (error) {
      console.error("Redis flushall error:", error);
      return false;
    }
  }

  // Get Redis info
  static async info() {
    try {
      return await redisClient.info();
    } catch (error) {
      console.error("Redis info error:", error);
      return null;
    }
  }
}

// Cache middleware for Express
const cacheMiddleware = (ttl = 300) => {
  return async (req, res, next) => {
    const cacheKey = `cache:${req.method}:${req.originalUrl}`;

    try {
      // Try to get from cache
      const cached = await RedisHelper.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      // Store original json method
      const originalJson = res.json;

      // Override json method to cache response
      res.json = (body) => {
        // Cache the response
        RedisHelper.set(cacheKey, body, ttl);
        // Send response
        originalJson.call(res, body);
      };

      next();
    } catch (error) {
      console.error("Cache middleware error:", error);
      next();
    }
  };
};

// Session management with Redis
class SessionManager {
  static async createSession(userId, sessionData, ttl = 7 * 24 * 60 * 60) {
    // 7 days
    const sessionId = `session:${userId}:${Date.now()}`;
    const session = {
      ...sessionData,
      userId,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + ttl * 1000).toISOString(),
    };

    await RedisHelper.set(sessionId, session, ttl);
    return sessionId;
  }

  static async getSession(sessionId) {
    return await RedisHelper.get(sessionId);
  }

  static async updateSession(sessionId, updates, ttl = 7 * 24 * 60 * 60) {
    const session = await RedisHelper.get(sessionId);
    if (session) {
      const updatedSession = { ...session, ...updates };
      await RedisHelper.set(sessionId, updatedSession, ttl);
      return updatedSession;
    }
    return null;
  }

  static async deleteSession(sessionId) {
    return await RedisHelper.del(sessionId);
  }

  static async deleteUserSessions(userId) {
    const pattern = `session:${userId}:*`;
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
    return keys.length;
  }
}

// Rate limiting with Redis
class RateLimiter {
  static async checkLimit(key, limit, window) {
    const current = await RedisHelper.incr(key);

    if (current === 1) {
      await RedisHelper.expire(key, window);
    }

    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
      resetTime: await RedisHelper.ttl(key),
    };
  }

  static async checkUserLimit(userId, limit, window) {
    const key = `rate_limit:user:${userId}`;
    return await this.checkLimit(key, limit, window);
  }

  static async checkIPLimit(ip, limit, window) {
    const key = `rate_limit:ip:${ip}`;
    return await this.checkLimit(key, limit, window);
  }
}

module.exports = {
  redisClient,
  RedisHelper,
  cacheMiddleware,
  SessionManager,
  RateLimiter,
};
