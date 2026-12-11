/** Erro de regra de negócio com o status HTTP sugerido: o Service lança, o Controller traduz */
export default class ServiceError extends Error {
    constructor(status, message) {
        super(message)
        this.name = 'ServiceError'
        this.status = status
    }
}
