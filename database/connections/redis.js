import { configDotenv } from 'dotenv'
import { createClient } from 'redis'

/** Redis (cache). Conecta só no primeiro uso; uma conexão por processo */
export default (() => {
    configDotenv({ quiet: true })

    const host = process.env.REDIS_HOST ?? 'redis_host'
    const port = process.env.REDIS_PORT ?? '6379'

    const client = createClient({ url: `redis://${host}:${port}` })

    client.on('error', (error) => console.error('Redis:', error.message))

    const state = { connecting: null }

    const connect = () => {
        state.connecting = state.connecting ?? client.connect().catch((error) => {
            state.connecting = null
            throw error
        })
        return state.connecting
    }

    const get = async (key) => {
        await connect()
        return client.get(key)
    }

    const set = async (key, value, ttlSeconds) => {
        await connect()
        return client.set(key, value, { EX: ttlSeconds })
    }

    /** Apaga todas as chaves que começam com o prefixo (SCAN, nunca KEYS) */
    const delByPrefix = async (prefix) => {
        await connect()
        const found = []
        for await (const batch of client.scanIterator({ MATCH: `${prefix}*`, COUNT: 100 })) {
            const keys = Array.isArray(batch) ? batch : [batch]
            found.push(...keys)
        }
        if (found.length === 0) {
            return 0
        }
        return client.del(found)
    }

    return { get, set, delByPrefix }
})()
