import AuthService from '../../Services/AuthService.js'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token; ausente, inválido ou expirado → 401 (com a mensagem que distingue).
 * O id do usuário vai para request.userId: é a base da API Contextual (/me).
 */
export default function AuthMiddleware(request, response, next) {
    try {
        request.userId = AuthService.verify(request.cookies?.auth_token)
        return next()
    } catch (error) {
        return response.status(401).json({ error: error.message })
    }
}
