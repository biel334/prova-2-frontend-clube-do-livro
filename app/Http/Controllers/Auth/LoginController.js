import AuthService from '../../../Services/AuthService.js'
import respondError from '../../../../utils/respondError.js'
import { isFilled } from '../../../../utils/validators.js'

/** POST /login: confere e-mail e senha (bcrypt.compare) e devolve o JWT com expiração. O frontend grava o cookie auth_token */
export default async function LoginController(request, response) {
    const { email, password } = request.body ?? {}

    if (!isFilled(email) || !isFilled(password)) {
        return response.status(400).json({ error: 'Informe e-mail e senha' })
    }
    try {
        const { token, expiresIn } = await AuthService.login(email, password)
        return response.json({ token, expiresIn })
    } catch (error) {
        return respondError(response, error)
    }
}
