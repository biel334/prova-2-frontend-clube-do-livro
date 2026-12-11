import { useCallback, useEffect, useRef, useState } from "react"
import type { Dispatch, SetStateAction } from "react"
import { isCancel } from "axios"
import { getErrorMessage } from "../utils/getErrorMessage"

export type UseAxiosResult<T> = {
    data: T | null
    error: string
    isLoading: boolean
    refetch: () => void
    setData: Dispatch<SetStateAction<T | null>>
}

/**
 * Hook genérico com os 3 estados de uma requisição (carregando, erro, sucesso).
 * loader: a função da pasta api/ que faz a chamada (recebe o AbortSignal). null = parado.
 * key: quando muda, o efeito roda de novo (sempre um valor primitivo).
 * A limpeza do efeito CANCELA a requisição anterior (AbortController): sem corrida entre respostas.
 */
export function useAxios<T>(loader: ((signal: AbortSignal) => Promise<T>) | null, key: string | number = ""): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(loader !== null)
    const [attempt, setAttempt] = useState(0)
    const loaderRef = useRef(loader)
    const isEnabled = loader !== null

    // A referência sempre aponta para o loader mais recente, sem entrar nas dependências do efeito
    useEffect(() => {
        loaderRef.current = loader
    })

    useEffect(() => {
        const currentLoader = loaderRef.current
        if (!isEnabled || !currentLoader) {
            setIsLoading(false)
            return
        }

        const controller = new AbortController()

        const load = async () => {
            setIsLoading(true)
            setError("")
            try {
                const result = await currentLoader(controller.signal)
                setData(result)
                setIsLoading(false)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err, "Erro ao carregar os dados"))
                setIsLoading(false)
            }
        }

        load()

        return () => controller.abort()
    }, [isEnabled, key, attempt])

    const refetch = useCallback(() => setAttempt((current) => current + 1), [])

    return { data, error, isLoading, refetch, setData }
}
