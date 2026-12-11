import bcrypt from 'bcrypt'
import UserModel from '../Models/UserModel.js'
import ServiceError from '../../utils/ServiceError.js'
import { paginated } from '../../utils/pagination.js'

const SALT_ROUNDS = 10

const isUniqueError = (error) => error?.name === 'SequelizeUniqueConstraintError'

/** Usuários: cadastro com bcrypt, perfil (/me), listagem paginada. Nunca devolve password (defaultScope do Model) */
const UserService = {
    async create({ name, email, password }) {
        const hash = await bcrypt.hash(String(password), SALT_ROUNDS)
        try {
            const user = await UserModel.create({ name: name.trim(), email: email.trim().toLowerCase(), password: hash })
            return UserService.findById(user.id)
        } catch (error) {
            if (isUniqueError(error)) {
                throw new ServiceError(409, 'Este e-mail já está cadastrado')
            }
            throw error
        }
    },

    async findById(id) {
        const user = await UserModel.findByPk(id)
        if (!user) {
            throw new ServiceError(404, 'Usuário não encontrado')
        }
        return user.toJSON()
    },

    async list({ page, limit, offset }) {
        const { rows, count } = await UserModel.findAndCountAll({ order: [['id', 'ASC']], limit, offset })
        return paginated({ page, limit, total: count, data: rows.map((row) => row.toJSON()) })
    },

    async update(id, { name, email, password }) {
        const user = await UserModel.findByPk(id)
        if (!user) {
            throw new ServiceError(404, 'Usuário não encontrado')
        }
        const changes = {
            ...(name ? { name: name.trim() } : {}),
            ...(email ? { email: email.trim().toLowerCase() } : {}),
            ...(password ? { password: await bcrypt.hash(String(password), SALT_ROUNDS) } : {})
        }
        try {
            await user.update(changes)
        } catch (error) {
            if (isUniqueError(error)) {
                throw new ServiceError(409, 'Este e-mail já está cadastrado')
            }
            throw error
        }
        return UserService.findById(id)
    },

    async remove(id) {
        const deleted = await UserModel.destroy({ where: { id } })
        if (deleted === 0) {
            throw new ServiceError(404, 'Usuário não encontrado')
        }
    },

    async setPicture(id, fileName) {
        await UserModel.update({ picture: fileName }, { where: { id } })
        return UserService.findById(id)
    },

    /** Só os ids: o reindex despacha um Job por usuário */
    async allIds() {
        const users = await UserModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })
        return users.map((user) => user.id)
    }
}

export default UserService
