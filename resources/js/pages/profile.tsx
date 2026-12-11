import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Loading, ErrorAlert, SuccessAlert } from "../components/Status"
import { useAxios } from "../hooks/useAxios"
import { getMeApi, updateMeApi, deleteMeApi } from "../api/meApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import { logout } from "../utils/authCookie"
import { formatDate } from "../utils/format"
import type { User, UserUpdate } from "../types/models"

type Form = { name: string; email: string; password: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const toForm = ({ name, email }: User): Form => ({ name, email, password: "" })

/** Só manda o que mudou: o corpo é um UserUpdate (Partial) */
const toBody = (form: Form, me: User): UserUpdate => ({
    ...(form.name.trim() !== me.name ? { name: form.name.trim() } : {}),
    ...(form.email.trim() !== me.email ? { email: form.email.trim() } : {}),
    ...(form.password ? { password: form.password } : {})
})

/** V3 · Meu perfil (GET /me e PUT /me: quem sou eu vem do cookie) */
function ProfileApp() {
    const { data: me, error: loadError, isLoading, setData } = useAxios<User>(getMeApi)
    const [form, setForm] = useState<Form>({ name: "", email: "", password: "" })
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const nameRef = useRef<HTMLInputElement>(null)

    // Chegou o perfil: preenche o formulário e põe o foco no nome
    useEffect(() => {
        if (!me) {
            return
        }
        setForm(toForm(me))
        nameRef.current?.focus()
    }, [me])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")
        if (!me) {
            return
        }
        if (form.name.trim().length < 2) {
            setError("O nome precisa ter ao menos 2 letras.")
            nameRef.current?.focus()
            return
        }
        if (!EMAIL.test(form.email.trim())) {
            setError("E-mail inválido.")
            return
        }
        if (form.password && form.password.length < 6) {
            setError("A nova senha precisa ter ao menos 6 caracteres.")
            return
        }
        const body = toBody(form, me)
        if (Object.keys(body).length === 0) {
            setSuccess("Nada mudou.")
            return
        }
        setIsSaving(true)
        try {
            const updated = await updateMeApi(body)
            setData(updated)
            setSuccess("Perfil atualizado!")
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar."))
        }
        setIsSaving(false)
    }

    const handleCloseError = () => setError("")
    const handleCloseSuccess = () => setSuccess("")

    const handleDeleteAccountClick = async () => {
        const isConfirmed = window.confirm("Excluir sua conta? Seus livros e participações também serão apagados.")
        if (!isConfirmed) {
            return
        }
        try {
            await deleteMeApi()
            logout()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível excluir a conta."))
        }
    }

    return (
        <Page active="profile" title="Meu perfil" subtitle="Seus dados. A API descobre quem você é pelo cookie, nunca por um id na URL.">
            <div className="row g-4">
                <div className="col-lg-7">
                    {isLoading && <Loading />}
                    <ErrorAlert message={loadError} />
                    {me && (
                        <form className="card card-body d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                            <ErrorAlert message={error} onClose={handleCloseError} />
                            <SuccessAlert message={success} onClose={handleCloseSuccess} />
                            <div>
                                <label className="form-label" htmlFor="name">Nome</label>
                                <input id="name" name="name" ref={nameRef} className="form-control" value={form.name} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="email">E-mail</label>
                                <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="form-label" htmlFor="password">Nova senha <small className="text-muted">(deixe em branco para manter)</small></label>
                                <input id="password" name="password" type="password" className="form-control" value={form.password} onChange={handleChange} autoComplete="new-password" />
                            </div>
                            <div className="d-flex justify-content-between">
                                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar"}</button>
                                <button type="button" className="btn btn-outline-danger" onClick={handleDeleteAccountClick}>Excluir conta</button>
                            </div>
                        </form>
                    )}
                </div>
                <div className="col-lg-5">
                    {me && (
                        <div className="card card-body">
                            <h2 className="h5">Resumo</h2>
                            <dl className="mb-0">
                                <dt>Id</dt><dd>{me.id}</dd>
                                <dt>Membro desde</dt><dd>{formatDate(me.created_at)}</dd>
                                <dt>Foto</dt><dd>{me.picture ?? "sem foto"}</dd>
                            </dl>
                        </div>
                    )}
                </div>
            </div>
        </Page>
    )
}

mountPage(<ProfileApp />)
