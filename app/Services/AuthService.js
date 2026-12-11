import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import UserModel from '../Models/UserModel.js'
import ServiceError from '../../utils/ServiceError.js'
import CONSTANTS from '../../bootstrap/config.js'

/**
 * Login e validação do JWT. É o mesmo Service para o AuthMiddleware (HTTP) e para o handshake do websocket.
 */
const AuthService = {
    async login(email, password) {
        const user = await UserModel.scope('withPassword').findOne({ where: { email: String(email).trim().toLowerCase() } })

        if (!user) {
            throw new ServiceError(401, 'E-mail ou senha inválidos')
        }

        const isPasswordValid = await bcrypt.compare(String(password), user.password)

        if (!isPasswordValid) {
            throw new ServiceError(401, 'E-mail ou senha inválidos')
        }

        const expiresIn = CONSTANTS.JWT_EXPIRES_IN_SECONDS
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn })

        return { token, expiresIn }
    },

    /** Devolve o id do usuário do token; distingue ausente, expirado e inválido (todos 401) */
    verify(token) {
        if (!token) {
            throw new ServiceError(401, 'Token ausente')
        }
        try {
            const { id } = jwt.verify(token, process.env.JWT_SECRET)
            return Number(id)
        } catch (error) {
            const message = (error.name === 'TokenExpiredError') ? 'Token expirado' : 'Token inválido'
            throw new ServiceError(401, message)
        }
    }
}

export default AuthService
