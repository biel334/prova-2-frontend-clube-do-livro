import fs from 'node:fs/promises'
import path from 'node:path'
import UserService from './UserService.js'
import ServiceError from '../../utils/ServiceError.js'
import CONSTANTS from '../../bootstrap/config.js'

export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

/** Foto de perfil: grava em storage/pictures (volume) e guarda só o nome do arquivo na coluna users.picture */
const PictureService = {
    isAllowed(fileName) {
        return ALLOWED_EXTENSIONS.includes(path.extname(String(fileName)).toLowerCase())
    },

    async save(userId, file) {
        if (!PictureService.isAllowed(file.name)) {
            throw new ServiceError(400, `Extensão inválida. Permitidas: ${ALLOWED_EXTENSIONS.join(', ')}`)
        }

        const previous = await UserService.findById(userId)
        const extension = path.extname(file.name).toLowerCase()
        const fileName = `user-${userId}-${Date.now()}${extension}`

        await fs.mkdir(CONSTANTS.PICTURES_DIR, { recursive: true })
        await file.mv(path.join(CONSTANTS.PICTURES_DIR, fileName))

        if (previous.picture) {
            await fs.rm(path.join(CONSTANTS.PICTURES_DIR, path.basename(previous.picture)), { force: true })
        }

        return UserService.setPicture(userId, fileName)
    },

    /** Caminho absoluto da foto do usuário (ou erro 404 se ele não tem foto) */
    async pathFor(userId) {
        const user = await UserService.findById(userId)

        if (!user.picture) {
            throw new ServiceError(404, 'Usuário sem foto')
        }

        const fullPath = path.join(CONSTANTS.PICTURES_DIR, path.basename(user.picture))
        const exists = await fs.access(fullPath).then(() => true).catch(() => false)

        if (!exists) {
            throw new ServiceError(404, 'Arquivo da foto não encontrado')
        }
        return fullPath
    }
}

export default PictureService
