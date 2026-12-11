import { mountPage } from "./mountPage"

function NotFound() {
    return (
        <main className="login-wrapper text-center">
            <div>
                <p className="display-1 mb-0">📕</p>
                <h1 className="page-title">Página não encontrada</h1>
                <p className="text-muted">Essa página saiu da estante.</p>
                <a className="btn btn-primary" href="/">Voltar ao início</a>
            </div>
        </main>
    )
}

mountPage(<NotFound />, { isPublic: true })
