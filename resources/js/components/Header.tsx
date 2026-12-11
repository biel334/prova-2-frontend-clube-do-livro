import { useAxios } from "../hooks/useAxios"
import { getMeApi } from "../api/meApi"
import { logout } from "../utils/authCookie"

export type PageKey = "users" | "profile" | "picture" | "books" | "clubs" | "membership" | "search" | "chat"

const LINKS: { key: PageKey; href: string; label: string }[] = [
    { key: "users", href: "/users", label: "Leitores" },
    { key: "books", href: "/books", label: "Minha estante" },
    { key: "clubs", href: "/clubs", label: "Clubes" },
    { key: "membership", href: "/membership", label: "Participação" },
    { key: "chat", href: "/chat", label: "Chat" },
    { key: "search", href: "/search", label: "Busca" },
    { key: "profile", href: "/profile", label: "Perfil" },
    { key: "picture", href: "/picture", label: "Foto" }
]

type HeaderProps = { active: PageKey }

/** O menu comum a todas as páginas logadas, com o botão de sair */
export function Header({ active }: HeaderProps) {
    const { data: me } = useAxios(getMeApi)

    const handleLogoutClick = () => logout()

    return (
        <header className="app-header">
            <nav className="navbar navbar-expand-lg navbar-dark container">
                <a className="navbar-brand brand" href="/users">📚 Clube do Livro</a>
                <div className="navbar-nav flex-row flex-wrap gap-1 me-auto">
                    {LINKS.map(({ key, href, label }) => (
                        <a key={key} href={href} className={`nav-link px-2 ${key === active ? "active" : ""}`} aria-current={key === active ? "page" : undefined}>
                            {label}
                        </a>
                    ))}
                </div>
                <div className="d-flex align-items-center gap-3">
                    <span className="small text-white-50">{me?.name ?? ""}</span>
                    <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogoutClick}>Sair</button>
                </div>
            </nav>
        </header>
    )
}
