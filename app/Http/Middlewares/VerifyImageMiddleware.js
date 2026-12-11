import PictureService, { ALLOWED_EXTENSIONS } from '../../Services/PictureService.js'

/** Antes do upload: confere que veio UM arquivo no campo "image" e que a extensão é de imagem */
export default function VerifyImageMiddleware(request, response, next) {
    const image = request.files?.image

    if (!image) {
        return response.status(400).json({ error: 'Envie a imagem no campo "image" (multipart/form-data)' })
    }
    if (Array.isArray(image)) {
        return response.status(400).json({ error: 'Envie apenas uma imagem' })
    }
    if (!PictureService.isAllowed(image.name)) {
        return response.status(400).json({ error: `Extensão inválida. Permitidas: ${ALLOWED_EXTENSIONS.join(', ')}` })
    }
    return next()
}
