import rabbit from '../database/connections/rabbit.js'
import { jobsDispatched } from './metrics.js'

/**
 * Fábrica de Job (unidade do _worker.js).
 * name: identifica o Job dentro da mensagem. queue: a fila onde ele é entregue (um worker por fila).
 * handle(payload): o Job só enxerga o payload (só dados) e chama um Service.
 * dispatch(payload): quem despacha (Controller, Event, Command) só entrega a mensagem na fila e segue.
 */
export function createJob({ name, queue, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }
    if (!queue || typeof queue !== 'string') {
        throw new Error(`Job ${name} precisa receber a queue onde é entregue.`)
    }
    if (typeof handle !== 'function') {
        throw new Error(`Job ${name} precisa receber um handle(payload) válido.`)
    }

    const dispatch = async (payload = {}) => {
        await rabbit.publish(queue, { job: name, payload })
        jobsDispatched.inc({ job_name: name })
    }

    return { name, queue, handle, dispatch }
}
