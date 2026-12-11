import { Op } from 'sequelize'
import ClubModel from '../Models/ClubModel.js'
import ClubUserModel from '../Models/ClubUserModel.js'
import UserModel from '../Models/UserModel.js'
import ServiceError from '../../utils/ServiceError.js'
import { paginated } from '../../utils/pagination.js'

const isUniqueError = (error) => error?.name === 'SequelizeUniqueConstraintError'

/** Clubes de leitura (CRUD) e a N×N usuário ↔ clube. É também quem diz se alguém pode entrar na sala do chat */
const ClubService = {
    async list({ page, limit, offset, search = '' }) {
        const where = search ? { name: { [Op.iLike]: `%${search}%` } } : {}
        const { rows, count } = await ClubModel.findAndCountAll({ where, order: [['id', 'ASC']], limit, offset })
        const ids = rows.map((club) => club.id)
        const counts = await ClubUserModel.count({ where: { id_club: ids }, group: ['id_club'] })
        const countByClub = new Map(counts.map(({ id_club, count: total }) => [id_club, Number(total)]))
        const data = rows.map((club) => ({ ...club.toJSON(), members_count: countByClub.get(club.id) ?? 0 }))
        return paginated({ page, limit, total: count, data })
    },

    async find(id) {
        const club = await ClubModel.findByPk(id)
        if (!club) {
            throw new ServiceError(404, 'Clube não encontrado')
        }
        return club
    },

    async create({ name, description, current_book }) {
        try {
            const club = await ClubModel.create({ name: name.trim(), description: description ?? null, current_book: current_book ?? null })
            return club.toJSON()
        } catch (error) {
            if (isUniqueError(error)) {
                throw new ServiceError(409, 'Já existe um clube com este nome')
            }
            throw error
        }
    },

    async update(id, { name, description, current_book }) {
        const club = await ClubService.find(id)
        try {
            await club.update({
                ...(name ? { name: name.trim() } : {}),
                ...(description !== undefined ? { description } : {}),
                ...(current_book !== undefined ? { current_book } : {})
            })
        } catch (error) {
            if (isUniqueError(error)) {
                throw new ServiceError(409, 'Já existe um clube com este nome')
            }
            throw error
        }
        return club.toJSON()
    },

    async remove(id) {
        const club = await ClubService.find(id)
        await club.destroy()
    },

    /** Os clubes de que o usuário participa (a N×N vista pelo lado do usuário) */
    async listForUser(userId) {
        const user = await UserModel.findByPk(userId, {
            include: [{ model: ClubModel, as: 'clubs', through: { attributes: [] } }],
            order: [[{ model: ClubModel, as: 'clubs' }, 'name', 'ASC']]
        })
        if (!user) {
            throw new ServiceError(404, 'Usuário não encontrado')
        }
        return user.clubs.map((club) => club.toJSON())
    },

    /** Associa o usuário a cada clube do array (ignora os que ele já tem) */
    async join(userId, clubIds) {
        const ids = [...new Set(clubIds.map(Number))]
        const found = await ClubModel.count({ where: { id: ids } })
        if (found !== ids.length) {
            throw new ServiceError(404, 'Algum clube informado não existe')
        }
        await ClubUserModel.bulkCreate(
            ids.map((id) => ({ id_user: userId, id_club: id })),
            { ignoreDuplicates: true }
        )
        return ClubService.listForUser(userId)
    },

    /** Desassocia o usuário de um clube */
    async leave(userId, clubId) {
        const deleted = await ClubUserModel.destroy({ where: { id_user: userId, id_club: clubId } })
        if (deleted === 0) {
            throw new ServiceError(404, 'Você não participa deste clube')
        }
    },

    /** A regra da sala: só quem tem a relação N×N entra (e lê as mensagens) */
    async isMember(userId, clubId) {
        const total = await ClubUserModel.count({ where: { id_user: userId, id_club: clubId } })
        return total > 0
    }
}

export default ClubService
