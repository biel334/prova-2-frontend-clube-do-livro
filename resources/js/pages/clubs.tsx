import { useState } from "react"
import type { ChangeEvent, FormEvent, MouseEvent } from "react"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Table } from "../components/Table"
import type { Column } from "../components/Table"
import { Pagination, CacheBadge } from "../components/Pagination"
import { Loading, ErrorAlert, SuccessAlert, Empty } from "../components/Status"
import { usePaginated } from "../hooks/usePaginated"
import { clubApi } from "../api/clubApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Club, ClubCreate } from "../types/models"

type ClubFormState = { name: string; description: string; current_book: string }

const EMPTY: ClubFormState = { name: "", description: "", current_book: "" }

const toBody = ({ name, description, current_book }: ClubFormState): ClubCreate => ({
    name: name.trim(),
    description: description.trim() || null,
    current_book: current_book.trim() || null
})

/** V6 · Clubes: CRUD completo de outra entidade, reaproveitando usePaginated, Table e Pagination */
function ClubsApp() {
    const { page, items, total, hasNext, hasPrevious, cache, isLoading, error, goNext, goPrevious, refetch } = usePaginated<Club>(clubApi.list, 10)
    const [form, setForm] = useState<ClubFormState>(EMPTY)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [formError, setFormError] = useState("")
    const [success, setSuccess] = useState("")

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setFormError("")
        setSuccess("")
        if (form.name.trim().length < 3) {
            setFormError("O nome do clube precisa ter ao menos 3 letras.")
            return
        }
        setIsSaving(true)
        try {
            const body = toBody(form)
            await (editingId === null ? clubApi.create(body) : clubApi.update(editingId, body))
            setSuccess(editingId === null ? "Clube criado!" : "Clube atualizado!")
            setForm(EMPTY)
            setEditingId(null)
            refetch()
        } catch (err) {
            setFormError(getErrorMessage(err, "Não foi possível salvar o clube."))
        }
        setIsSaving(false)
    }

    const handleEditClick = (event: MouseEvent<HTMLButtonElement>) => {
        const club = items.find(({ id }) => id === Number(event.currentTarget.dataset.id))
        if (!club) {
            return
        }
        setEditingId(club.id)
        setForm({ name: club.name, description: club.description ?? "", current_book: club.current_book ?? "" })
        setSuccess("")
    }

    const handleCancelClick = () => {
        setEditingId(null)
        setForm(EMPTY)
    }

    const handleDeleteClick = async (event: MouseEvent<HTMLButtonElement>) => {
        const id = Number(event.currentTarget.dataset.id)
        const isConfirmed = window.confirm("Excluir este clube? As mensagens e participações dele também somem.")
        if (!isConfirmed) {
            return
        }
        try {
            await clubApi.remove(id)
            setSuccess("Clube excluído.")
            refetch()
        } catch (err) {
            setFormError(getErrorMessage(err, "Não foi possível excluir o clube."))
        }
    }

    const handlePrevious = () => goPrevious()
    const handleNext = () => goNext()

    const columns: Column<Club>[] = [
        { key: "name", header: "Clube", render: ({ name, description }) => <><strong>{name}</strong><div className="small text-muted">{description ?? ""}</div></> },
        { key: "book", header: "Livro do momento", render: ({ current_book }) => current_book ?? "—" },
        { key: "members", header: "Membros", render: ({ members_count }) => members_count ?? 0, className: "text-center" },
        {
            key: "actions",
            header: "",
            className: "text-end",
            render: ({ id }) => (
                <div className="btn-group btn-group-sm">
                    <button type="button" className="btn btn-outline-secondary" data-id={id} onClick={handleEditClick}>Editar</button>
                    <button type="button" className="btn btn-outline-danger" data-id={id} onClick={handleDeleteClick}>Excluir</button>
                </div>
            )
        }
    ]

    return (
        <Page active="clubs" title="Clubes de leitura" subtitle="Cada clube é também uma sala de chat.">
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between align-items-center bg-transparent">
                            <strong>Todos os clubes</strong>
                            <CacheBadge cache={cache} />
                        </div>
                        <div className="card-body">
                            <ErrorAlert message={error} />
                            {isLoading && <Loading />}
                            {!isLoading && !error && items.length === 0 && <Empty>Nenhum clube ainda. Crie o primeiro!</Empty>}
                            {!isLoading && items.length > 0 && <Table columns={columns} rows={items} rowKey={({ id }) => id} />}
                            <Pagination page={page} total={total} hasNext={hasNext} hasPrevious={hasPrevious} isLoading={isLoading} onPrevious={handlePrevious} onNext={handleNext} />
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <form className="card card-body d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                        <h2 className="h5 mb-0">{editingId === null ? "Novo clube" : "Editar clube"}</h2>
                        <ErrorAlert message={formError} />
                        <SuccessAlert message={success} />
                        <div>
                            <label className="form-label" htmlFor="name">Nome</label>
                            <input id="name" name="name" className="form-control" value={form.name} onChange={handleChange} maxLength={120} />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="current_book">Livro do momento</label>
                            <input id="current_book" name="current_book" className="form-control" value={form.current_book} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="form-label" htmlFor="description">Descrição</label>
                            <textarea id="description" name="description" className="form-control" rows={3} value={form.description} onChange={handleChange} />
                        </div>
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar"}</button>
                            {editingId !== null && <button type="button" className="btn btn-outline-secondary" onClick={handleCancelClick}>Cancelar</button>}
                        </div>
                    </form>
                </div>
            </div>
        </Page>
    )
}

mountPage(<ClubsApp />)
