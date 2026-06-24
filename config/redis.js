// Redis is used for fast server-side session & cache storage
//server side live on my backend
//fast momory storage - stores session data super quickly
//session lookup - when client sends a cookie, server checks redis to see who are they
const { createClient } = require('redis')

const redisClient = createClient({
    url: process.env.REDIS_URL,  // ✅ Fixed typo
});

redisClient.on('connect', () => console.log('Redis Connected'));
redisClient.on('error', (err) => console.error(`Redis Error: ${err.message}`))

const connectRedis = async () => {
    await redisClient.connect();
}

module.exports = { redisClient, connectRedis }  // 