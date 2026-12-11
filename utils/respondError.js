/** Traduz o erro do Service para a resposta HTTP: ServiceError leva o status; o resto vira 500 */
export default function respondError(response, error) {
    if (error?.name === 'ServiceError') {
        return response.status(error.status).json({ error: error.message })
    }
    console.error(error)
    return response.status(500).json({ error: 'Erro interno do servidor' })
}
