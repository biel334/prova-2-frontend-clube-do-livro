import { useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mountPage } from "./mountPage"
import { loginApi, registerApi } from "../api/authApi"
import { hasValidToken, saveAuthCookie } from "../utils/authCookie"
import { getErrorMessage } from "../utils/getErrorMessage"
import { ErrorAlert, SuccessAlert } from "../components/Status"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Form = { name: string; email: string; password: string }

const EMPTY_FORM: Form = { name: "", email: "", password: "" }

/** Valida antes de enviar: devolve a primeira mensagem de erro ou "" */
const validate = ({ name, email, password }: Form, isRegistering: boolean): string => {
    if (isRegistering && name.trim().length < 2) {
        return "Informe seu nome."
    }
    if (!EMAIL.test(email.trim())) {
        return "Informe um e-mail válido."
    }
    if (password.length < 6) {
        return "A senha precisa ter ao menos 6 caracteres."
    }
    return ""
}

/** V1 · Login e cadastro */
function LoginApp() {
    const [form, setForm] = useState<Form>(EMPTY_FORM)
    const [isRegistering, setIsRegistering] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const passwordRef = useRef<HTMLInputElement>(null)

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleToggleModeClick = () => {
        setIsRegistering((current) => !current)
        setError("")
        setSuccess("")
    }

    const handleLogin = async () => {
        const { token, expiresIn } = await loginApi({ email: form.email.trim(), password: form.password })
        saveAuthCookie(token, expiresIn)
        window.location.href = "/users"
    }

    const handleRegister = async () => {
        const { name, email, password } = form
        await registerApi({ name: name.trim(), email: email.trim(), password })
        setSuccess("Conta criada! Agora é só entrar.")
        setIsRegistering(false)
        setForm((current) => ({ ...current, password: "" }))
        passwordRef.current?.focus()
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        const validationError = validate(form, isRegistering)
        if (validationError) {
            setError(validationError)
            return
        }

        setIsLoading(true)
        try {
            await (isRegistering ? handleRegister() : handleLogin())
        } catch (err) {
            setError(getErrorMessage(err, isRegistering ? "Não foi possível criar a conta." : "E-mail ou senha inválidos."))
        }
        setIsLoading(false)
    }

    const title = isRegistering ? "Criar conta" : "Entrar"

    return (
        <main className="login-wrapper">
            <div className="login-card">
                <div className="text-center mb-4">
                    <div className="display-4">📚</div>
                    <h1 className="page-title">Clube do Livro</h1>
                    <p className="text-muted">Sua estante, seus clubes e a conversa sobre o livro do mês.</p>
                </div>

                <form className="card card-body p-4 d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
                    <h2 className="h4 mb-0">{title}</h2>

                    <ErrorAlert message={error} />
                    <SuccessAlert message={success} />

                    {isRegistering && (
                        <div>
                            <label className="form-label" htmlFor="name">Nome</label>
                            <input id="name" name="name" className="form-control" value={form.name} onChange={handleChange} autoComplete="name" />
                        </div>
                    )}

                    <div>
                        <label className="form-label" htmlFor="email">E-mail</label>
                        <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={handleChange} autoComplete="email" autoFocus />
                    </div>

                    <div>
                        <label className="form-label" htmlFor="password">Senha</label>
                        <input id="password" name="password" type="password" ref={passwordRef} className="form-control" value={form.password} onChange={handleChange} autoComplete={isRegistering ? "new-password" : "current-password"} />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                        {isLoading ? "Aguarde..." : title}
                    </button>

                    <button type="button" className="btn btn-link p-0" onClick={handleToggleModeClick}>
                        {isRegistering ? "Já tenho conta: entrar" : "Não tem conta? Criar conta"}
                    </button>
                </form>
            </div>
        </main>
    )
}

if (hasValidToken()) {
    window.location.replace("/users")
}

mountPage(<LoginApp />, { isPublic: true })
