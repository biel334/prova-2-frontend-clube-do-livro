import { httpDuration, httpRequests } from '../../../utils/metrics.js'

/** Mede cada requisição (método, rota, status). A rota é o PADRÃO (/clubs/:id), nunca a URL com ids */
export default function MetricsMiddleware(request, response, next) {
    const stopTimer = httpDuration.startTimer()

    response.on('finish', () => {
        const route = request.route ? `${request.baseUrl}${request.route.path}` : 'nao_encontrada'
        const labels = { method: request.method, route, status: String(response.statusCode) }
        stopTimer(labels)
        httpRequests.inc(labels)
    })

    return next()
}
