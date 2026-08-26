import Redis from "ioredis"

const memoryStore = new Map()
let redisClient = null

if (process.env.REDIS_URL) {
  try {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          console.warn("Redis connection limit reached. Using in-memory store.")
          return null
        }
        return Math.min(times * 200, 1000)
      },
    })

    redisClient.on("connect", () => {
      console.log("Redis connected successfully")
    })

    redisClient.on("error", (err) => {
      console.error("Redis error:", err.message)
    })
  } catch (err) {
    console.error("Failed to initialize Redis client:", err.message)
  }
} else {
  console.warn("REDIS_URL is not set. Using in-memory session store.")
}

const redis = {
  async get(key) {
    if (redisClient && redisClient.status === "ready") {
      try {
        return await redisClient.get(key)
      } catch (err) {
        console.error("Redis GET error, using memory fallback:", err.message)
      }
    }
    const item = memoryStore.get(key)
    if (!item) return null
    if (item.expiresAt && Date.now() > item.expiresAt) {
      memoryStore.delete(key)
      return null
    }
    return item.value
  },

  async set(key, value, mode, durationSeconds) {
    if (redisClient && redisClient.status === "ready") {
      try {
        if (mode === "EX" && durationSeconds) {
          return await redisClient.set(key, value, "EX", durationSeconds)
        }
        return await redisClient.set(key, value)
      } catch (err) {
        console.error("Redis SET error, using memory fallback:", err.message)
      }
    }
    const expiresAt = durationSeconds ? Date.now() + durationSeconds * 1000 : null
    memoryStore.set(key, { value, expiresAt })
    return "OK"
  },

  async del(key) {
    if (redisClient && redisClient.status === "ready") {
      try {
        return await redisClient.del(key)
      } catch (err) {
        console.error("Redis DEL error, using memory fallback:", err.message)
      }
    }
    memoryStore.delete(key)
    return 1;
  },
}

export default redis