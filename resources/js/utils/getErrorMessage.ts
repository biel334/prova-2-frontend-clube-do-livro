import { AxiosError } from "axios"
import type { ApiErrorBody } from "../types/api"

/** Mensagem legível: o campo "error" da API, ou um texto padrão */
export function getErrorMessage(error: unknown, fallback = "Algo deu errado. Tente novamente."): string {
    if (!(error instanceof AxiosError)) {
        return fallback
    }
    if (!error.response) {
        return "Sem resposta do servidor. Verifique se o projeto está no ar."
    }
    const body: ApiErrorBody | undefined = error.response.data
    return body?.error ?? fallback
}
