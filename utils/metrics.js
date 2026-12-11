import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client'

/** Métricas no formato do Prometheus. O nodeweb expõe em GET /metrics; o Prometheus busca (pull) pela data-network */
export const register = new Registry()

collectDefaultMetrics({ register })

export const httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Requisições HTTP por método, rota e status',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.005, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Leituras de listagem servidas pelo Redis (HIT)',
    labelNames: ['resource'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Leituras de listagem que foram ao Postgres (MISS)',
    labelNames: ['resource'],
    registers: [register]
})

export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs entregues ao RabbitMQ, por Job',
    labelNames: ['job_name'],
    registers: [register]
})

export const imagesUploaded = new Counter({
    name: 'images_uploaded_total',
    help: 'Fotos de perfil enviadas com sucesso',
    registers: [register]
})
