import { useEffect, useRef, useState } from "react"
import type { ChangeEvent } from "react"
import { isCancel } from "axios"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Loading, ErrorAlert, Empty } from "../components/Status"
import { Avatar } from "../components/Avatar"
import { useDebounce } from "../hooks/useDebounce"
import { searchUsersApi } from "../api/searchApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Paginated } from "../types/api"
import type { UserSearchHit } from "../types/models"

/** V8 · Busca no Elasticsearch: dispara ~300 ms depois da última tecla; a limpeza cancela a busca anterior */
function SearchApp() {
    const [query, setQuery] = useState("")
    const [result, setResult] = useState<Paginated<UserSearchHit> | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const inputRef = useRef<HTMLInputElement>(null)
    const debouncedQuery = useDebounce(query.trim(), 300)

    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    useEffect(() => {
        if (!debouncedQuery) {
            setResult(null)
            setIsLoading(false)
            return
        }
        const controller = new AbortController()
        const search = async () => {
            setIsLoading(true)
            setError("")
            try {
                setResult(await searchUsersApi(debouncedQuery, controller.signal))
                setIsLoading(false)
            } catch (err) {
                if (isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err, "Erro na busca."))
                setIsLoading(false)
            }
        }
        search()
        return () => controller.abort()
    }, [debouncedQuery])

    const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)

    const hits = result?.data ?? []
    const isTyping = query.trim() !== debouncedQuery

    return (
        <Page active="search" title="Buscar leitores" subtitle="Busca no Elasticsearch por nome ou e-mail, tolerante a erro de digitação (tente “mariana” ou “marina”).">
            <div className="card card-body">
                <input
                    ref={inputRef}
                    type="search"
                    className="form-control form-control-lg"
                    placeholder="Digite um nome ou e-mail..."
                    value={query}
                    onChange={handleQueryChange}
                    aria-label="Buscar leitores"
                />
                <div className="mt-3">
                    <ErrorAlert message={error} />
                    {(isLoading || isTyping) && debouncedQuery !== "" && <Loading label="Buscando..." />}
                    {!query.trim() && <Empty>Comece a digitar para buscar.</Empty>}
                    {result && !isLoading && !isTyping && hits.length === 0 && <Empty>Nenhum leitor encontrado.</Empty>}
                    {result && hits.length > 0 && (
                        <>
                            <p className="small text-muted">{result.total} resultado(s) para “{debouncedQuery}”</p>
                            <ul className="list-group">
                                {hits.map(({ id, name, email, score }) => (
                                    <li key={id} className="list-group-item d-flex align-items-center gap-3 search-hit">
                                        <Avatar name={name} size={36} />
                                        <div className="flex-grow-1">
                                            <strong>{name}</strong>
                                            <div className="small text-muted">{email}</div>
                                        </div>
                                        <small className="text-muted">relevância {score.toFixed(2)}</small>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </div>
        </Page>
    )
}

mountPage(<SearchApp />)
