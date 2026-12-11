import { configDotenv } from 'dotenv'
import { connect as amqpConnect } from 'amqplib'
import { sleep } from '../../utils/sleep.js'

/**
 * RabbitMQ: filas (Jobs, um worker por fila) e exchange fanout (Events do websocket).
 * Uma conexão e um canal por processo.
 */
export default (() => {
    configDotenv({ quiet: true })

    const state = { connection: null, channel: null }

    const options = {
        protocol: 'amqp',
        hostname: process.env.RABBITMQ_HOST ?? 'rabbitmq_host',
        port: Number(process.env.RABBITMQ_PORT ?? 5672),
        username: process.env.RABBITMQ_USER,
        password: process.env.RABBITMQ_PASSWORD
    }

    const tryConnect = async (attempt) => {
        try {
            state.connection = await amqpConnect(options)
            return state.connection
        } catch (error) {
            if (attempt >= 15) {
                throw error
            }
            console.warn(`RabbitMQ indisponível (tentativa ${attempt}/15), tentando de novo em 2 s...`)
            await sleep(2)
            return tryConnect(attempt + 1)
        }
    }

    const connect = async () => state.connection ?? tryConnect(1)

    const isConnected = () => state.connection !== null

    const createChannel = async () => {
        const connection = await connect()
        state.channel = state.channel ?? await connection.createChannel()
        return state.channel
    }

    /** Exchange fanout: copia a mensagem para TODAS as filas ligadas a ele */
    const assertExchange = async (exchange) => {
        const channel = await createChannel()
        await channel.assertExchange(exchange, 'fanout', { durable: false })
        return channel
    }

    /** Producer do websocket: publica { event, payload } no exchange */
    const notify = async (exchange, event, payload) => {
        const channel = await assertExchange(exchange)
        return channel.publish(exchange, '', Buffer.from(JSON.stringify({ event, payload })))
    }

    /** Consumer do websocket: fila DINÂMICA (nome vazio, exclusiva) deste processo, ligada ao exchange */
    const subscribe = async (exchange, onNotification) => {
        const channel = await assertExchange(exchange)
        const { queue } = await channel.assertQueue('', { exclusive: true })
        await channel.bindQueue(queue, exchange, '')
        console.log(`Fila dinâmica ${queue} ligada ao exchange ${exchange}`)
        return channel.consume(queue, (message) => {
            if (!message) {
                return
            }
            const { event, payload } = JSON.parse(message.content.toString())
            onNotification(event, payload)
        }, { noAck: true })
    }

    const assertQueue = async (queue) => {
        const channel = await createChannel()
        await channel.assertQueue(queue, { durable: true })
        return channel
    }

    /** Producer de Job: entrega { job, payload } na fila */
    const publish = async (queue, message) => {
        const channel = await assertQueue(queue)
        return channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true })
    }

    /** Consumer do worker: uma mensagem por vez, ack depois do handle */
    const consume = async (queue, onMessage) => {
        const channel = await assertQueue(queue)
        await channel.prefetch(1)
        return channel.consume(queue, async (message) => {
            if (!message) {
                return
            }
            await onMessage(message)
            channel.ack(message)
        }, { noAck: false })
    }

    const close = async () => {
        if (state.channel) {
            await state.channel.close()
            state.channel = null
        }
        if (state.connection) {
            await state.connection.close()
            state.connection = null
        }
    }

    return { connect, isConnected, notify, subscribe, publish, consume, close }
})()
