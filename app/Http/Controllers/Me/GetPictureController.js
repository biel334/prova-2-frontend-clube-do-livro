import PictureService from '../../../Services/PictureService.js'
import respondError from '../../../../utils/respondError.js'

/**
 * GET /me/picture: devolve o ARQUIVO da foto. A rota exige o cookie, e <img src> não manda cabeçalho próprio:
 * por isso a view baixa com o Axios (responseType: "blob") e mostra com URL.createObjectURL.
 */
export default async function GetPictureController(request, response) {
    try {
        const fullPath = await PictureService.pathFor(request.userId)
        response.set('Cache-Control', 'private, no-store')
        return response.sendFile(fullPath)
    } catch (error) {
        return respondError(response, error)
    }
}
