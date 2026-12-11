import { configDotenv } from 'dotenv'
import pg from 'pg'

const { Pool } = pg

/** Conexão "crua" com o Postgres: usada pelas migrations e pela seed (SQL puro) */
export default (() => {
    configDotenv({ quiet: true })

    const state = { pool: null }

    const connect = () => {
        state.pool = state.pool ?? new Pool({
            host: process.env.POSTGRES_HOST,
            database: process.env.POSTGRES_DB,
            port: Number(process.env.POSTGRES_PORT),
            user: process.env.POSTGRES_USER,
            password: process.env.POSTGRES_PASSWORD
        })
        return state.pool
    }

    const query = (sql, params = []) => connect().query(sql, params)

    const close = async () => {
        if (!state.pool) {
            return
        }
        await state.pool.end()
        state.pool = null
    }

    return { query, close }
})()
