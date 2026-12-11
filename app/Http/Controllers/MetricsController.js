import { register } from '../../../utils/metrics.js'

/** GET /metrics: só o Prometheus, pela data-network. O Nginx devolve 404 para /api/metrics */
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)
    return response.end(await register.metrics())
}
