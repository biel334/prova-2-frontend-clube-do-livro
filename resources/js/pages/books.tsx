import { useState } from "react"
import type { MouseEvent } from "react"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { BookForm } from "../components/BookForm"
import { Loading, ErrorAlert, Empty } from "../components/Status"
import { useAxios } from "../hooks/useAxios"
import { listMyBooksApi, createMyBookApi, updateMyBookApi, deleteMyBookApi } from "../api/bookApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import type { Book, BookCreate, BookStatus } from "../types/models"

const SHELVES: { status: BookStatus; label: string }[] = [
    { status: "lendo", label: "Lendo agora" },
    { status: "quero-ler", label: "Quero ler" },
    { status: "lido", label: "Lidos" }
]

/** V5 · Minha estante: CRUD do que PERTENCE ao usuário (/me/books). O estado da lista mora aqui, no pai */
function BooksApp() {
    const { data, error: loadError, isLoading, setData } = useAxios<Book[]>(listMyBooksApi)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState("")

    const books = data ?? []

    const handleCreate = async (body: BookCreate) => {
        setIsSaving(true)
        setError("")
        try {
            const created = await createMyBookApi(body)
            setData((current) => [created, ...(current ?? [])])
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível adicionar o livro."))
        }
        setIsSaving(false)
    }

    const handleUpdate = async (body: BookCreate) => {
        if (editingId === null) {
            return
        }
        setIsSaving(true)
        setError("")
        try {
            const updated = await updateMyBookApi(editingId, body)
            setData((current) => (current ?? []).map((book) => (book.id === updated.id ? updated : book)))
            setEditingId(null)
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar o livro."))
        }
        setIsSaving(false)
    }

    const handleEditClick = (event: MouseEvent<HTMLButtonElement>) => setEditingId(Number(event.currentTarget.dataset.id))

    const handleCancelEdit = () => setEditingId(null)

    const handleDeleteClick = async (event: MouseEvent<HTMLButtonElement>) => {
        const id = Number(event.currentTarget.dataset.id)
        const isConfirmed = window.confirm("Tirar este livro da estante?")
        if (!isConfirmed) {
            return
        }
        setError("")
        try {
            await deleteMyBookApi(id)
            setData((current) => (current ?? []).filter((book) => book.id !== id))
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível excluir o livro."))
        }
    }

    return (
        <Page active="books" title="Minha estante" subtitle="Os livros são seus: a API só mostra os do usuário do cookie.">
            <div className="card card-body mb-4">
                <h2 className="h5">Adicionar livro</h2>
                <BookForm initial={null} isSaving={isSaving} onSave={handleCreate} />
            </div>

            <ErrorAlert message={error || loadError} />
            {isLoading && <Loading />}
            {!isLoading && !loadError && books.length === 0 && <Empty>Sua estante está vazia. Adicione o primeiro livro acima.</Empty>}

            <div className="row g-4">
                {SHELVES.map(({ status, label }) => {
                    const shelf = books.filter((book) => book.status === status)
                    return (
                        <section key={status} className="col-lg-4">
                            <h2 className="h5 d-flex align-items-center gap-2">
                                {label} <span className="badge text-bg-light border">{shelf.length}</span>
                            </h2>
                            <ul className="list-group">
                                {shelf.map((book) => (
                                    <li key={book.id} className="list-group-item">
                                        {editingId === book.id && (
                                            <BookForm initial={book} isSaving={isSaving} onSave={handleUpdate} onCancel={handleCancelEdit} />
                                        )}
                                        {editingId !== book.id && (
                                            <div className="d-flex justify-content-between align-items-start gap-2">
                                                <div>
                                                    <strong>{book.title}</strong>
                                                    <div className="small text-muted">{book.author}{book.year ? ` · ${book.year}` : ""}</div>
                                                    <span className={`badge book-status book-status-${book.status}`}>{book.status}</span>
                                                </div>
                                                <div className="btn-group btn-group-sm">
                                                    <button type="button" className="btn btn-outline-secondary" data-id={book.id} onClick={handleEditClick}>Editar</button>
                                                    <button type="button" className="btn btn-outline-danger" data-id={book.id} onClick={handleDeleteClick}>Excluir</button>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )
                })}
            </div>
        </Page>
    )
}

mountPage(<BooksApp />)
