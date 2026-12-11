import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { BOOK_STATUSES } from "../types/models"
import type { Book, BookCreate, BookStatus } from "../types/models"

type BookFormState = { title: string; author: string; year: string; status: BookStatus }

const EMPTY: BookFormState = { title: "", author: "", year: "", status: "quero-ler" }

const toState = (book: Book | null): BookFormState =>
    book ? { title: book.title, author: book.author, year: book.year?.toString() ?? "", status: book.status } : EMPTY

const isStatus = (value: string): value is BookStatus => BOOK_STATUSES.some((status) => status === value)

type BookFormProps = {
    initial: Book | null
    isSaving: boolean
    onSave: (body: BookCreate) => void
    onCancel?: () => void
}

/** Formulário controlado, usado para criar e para editar (quem salva é o pai: estado levantado) */
export function BookForm({ initial, isSaving, onSave, onCancel }: BookFormProps) {
    const [form, setForm] = useState<BookFormState>(toState(initial))
    const [error, setError] = useState("")

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const year = form.year.trim() ? Number(form.year) : null
        if (!form.title.trim() || !form.author.trim()) {
            setError("Título e autor são obrigatórios.")
            return
        }
        if (year !== null && (!Number.isInteger(year) || year < 1 || year > new Date().getFullYear() + 1)) {
            setError("Ano inválido.")
            return
        }
        if (!isStatus(form.status)) {
            setError("Status inválido.")
            return
        }
        setError("")
        onSave({ title: form.title.trim(), author: form.author.trim(), year, status: form.status })
        if (!initial) {
            setForm(EMPTY)
        }
    }

    return (
        <form className="row g-2 align-items-end" onSubmit={handleSubmit} noValidate>
            {error && <div className="col-12"><div className="alert alert-danger py-2 mb-1">{error}</div></div>}
            <div className="col-md-4">
                <label className="form-label small">Título</label>
                <input name="title" className="form-control" value={form.title} onChange={handleChange} />
            </div>
            <div className="col-md-3">
                <label className="form-label small">Autor</label>
                <input name="author" className="form-control" value={form.author} onChange={handleChange} />
            </div>
            <div className="col-md-2">
                <label className="form-label small">Ano</label>
                <input name="year" inputMode="numeric" className="form-control" value={form.year} onChange={handleChange} />
            </div>
            <div className="col-md-2">
                <label className="form-label small">Status</label>
                <select name="status" className="form-select" value={form.status} onChange={handleChange}>
                    {BOOK_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
            </div>
            <div className="col-md-1 d-flex gap-1">
                <button type="submit" className="btn btn-primary w-100" disabled={isSaving} title="Salvar">{initial ? "✔" : "+"}</button>
                {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel} title="Cancelar">✕</button>}
            </div>
        </form>
    )
}
