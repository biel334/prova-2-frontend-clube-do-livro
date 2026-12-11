import { isFilled } from '../../../../utils/validators.js'

/** Validação do corpo de clube: no create o nome é obrigatório; no update tudo é opcional */
export function validateClubBody(body, isPartial) {
    const { name, description, current_book } = body ?? {}
    const errors = [
        ...((isPartial && name === undefined) || isFilled(name) ? [] : ['Nome do clube é obrigatório']),
        ...(String(name ?? '').length <= 120 ? [] : ['Nome com no máximo 120 caracteres'])
    ]
    return { errors, data: { name, description, current_book } }
}
