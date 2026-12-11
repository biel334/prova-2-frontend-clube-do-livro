import { useEffect, useState } from "react"
import type { ChangeEvent } from "react"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Loading, ErrorAlert, SuccessAlert, Empty } from "../components/Status"
import { useAxios } from "../hooks/useAxios"
import { clubApi } from "../api/clubApi"
import { listMyClubsApi, joinClubsApi, leaveClubApi } from "../api/membershipApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Club } from "../types/models"

type MembershipData = { clubs: Club[]; mine: Club[] }

/** As duas listas são independentes: busca as duas ao mesmo tempo */
const loadMembership = async (signal: AbortSignal): Promise<MembershipData> => {
    const [all, mine] = await Promise.all([clubApi.list(1, 50, signal), listMyClubsApi(signal)])
    return { clubs: all.result.data, mine }
}

/** Marca/desmarca um id sem mutar o array */
const toggleClub = (selectedIds: number[], clubId: number): number[] => {
    const isSelected = selectedIds.includes(clubId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== clubId)
    }
    return [...selectedIds, clubId]
}

/** V7 · Minha participação (N×N): caixas de seleção para associar e desassociar */
function MembershipApp() {
    const { data, error: loadError, isLoading, refetch } = useAxios<MembershipData>(loadMembership)
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    const savedIds = data?.mine.map(({ id }) => id) ?? []
    const savedKey = savedIds.join(",")

    // Chegou do servidor: o que está salvo vira a seleção inicial
    useEffect(() => {
        setSelectedIds(savedKey ? savedKey.split(",").map(Number) : [])
    }, [savedKey])

    const toJoin = selectedIds.filter((id) => !savedIds.includes(id))
    const toLeave = savedIds.filter((id) => !selectedIds.includes(id))
    const hasChanges = toJoin.length > 0 || toLeave.length > 0

    const handleToggle = (event: ChangeEvent<HTMLInputElement>) => {
        const clubId = Number(event.target.value)
        setSelectedIds((current) => toggleClub(current, clubId))
        setSuccess("")
    }

    const handleSaveClick = async () => {
        setIsSaving(true)
        setError("")
        setSuccess("")
        try {
            await Promise.all([
                ...(toJoin.length > 0 ? [joinClubsApi(toJoin)] : []),
                ...toLeave.map((id) => leaveClubApi(id))
            ])
            setSuccess(`Participação salva: ${toJoin.length} entrada(s), ${toLeave.length} saída(s).`)
            refetch()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar a participação."))
        }
        setIsSaving(false)
    }

    const clubs = data?.clubs ?? []

    return (
        <Page active="membership" title="Minha participação" subtitle="Marque os clubes de que você participa. Só quem participa entra no chat do clube.">
            <div className="card card-body">
                <ErrorAlert message={error || loadError} />
                <SuccessAlert message={success} />
                {isLoading && <Loading />}
                {!isLoading && !loadError && clubs.length === 0 && <Empty>Nenhum clube cadastrado ainda.</Empty>}
                <div className="row g-3">
                    {clubs.map((club) => (
                        <div key={club.id} className="col-md-6 col-xl-4">
                            <label className={`card card-body h-100 ${selectedIds.includes(club.id) ? "border-success" : ""}`} htmlFor={`club-${club.id}`} style={{ cursor: "pointer" }}>
                                <div className="form-check">
                                    <input
                                        id={`club-${club.id}`}
                                        type="checkbox"
                                        className="form-check-input"
                                        value={club.id}
                                        checked={selectedIds.includes(club.id)}
                                        onChange={handleToggle}
                                    />
                                    <strong className="form-check-label">{club.name}</strong>
                                </div>
                                <small className="text-muted">{club.current_book ? `📖 ${club.current_book}` : "Sem livro do momento"}</small>
                            </label>
                        </div>
                    ))}
                </div>
                <div className="d-flex justify-content-between align-items-center mt-4">
                    <small className="text-muted">{selectedIds.length} clube(s) selecionado(s){hasChanges ? " · alterações não salvas" : ""}</small>
                    <button type="button" className="btn btn-primary" disabled={!hasChanges || isSaving} onClick={handleSaveClick}>
                        {isSaving ? "Salvando..." : "Salvar participação"}
                    </button>
                </div>
            </div>
        </Page>
    )
}

mountPage(<MembershipApp />)
