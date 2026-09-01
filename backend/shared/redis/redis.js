import Redis from "ioredis"

const memoryStore = new Map()
let redisClient = null

if (process.env.REDIS_URL) {
  try {
    const isTls = process.env.REDIS_URL.startsWith("rediss://")
    const options = {
      maxRetriesPerRequest: null,
      retryStrategy(times) {
        return Math.min(times * 200, 3000)
      },
    }
    if (isTls) {
      options.tls = { rejectUnauthorized: false }
    }
    redisClient = new Redis(process.env.REDIS_URL, options)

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
    if (redisClient) {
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
    if (redisClient) {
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
    if (redisClient) {
      try {
        return await redisClient.del(key)
      } catch (err) {
        console.error("Redis DEL error, using memory fallback:", err.message)
      }
    }
    memoryStore.delete(key)
    return 1
  },
}

export default redis