import type { ReactNode } from "react"
import { Header } from "./Header"
import type { PageKey } from "./Header"

type PageProps = {
    active: PageKey
    title: string
    subtitle?: string
    children: ReactNode
}

/** Layout das telas logadas: cabeçalho + título + conteúdo */
export function Page({ active, title, subtitle, children }: PageProps) {
    return (
        <>
            <Header active={active} />
            <main className="container py-4 py-lg-5">
                <div className="mb-4">
                    <h1 className="page-title">{title}</h1>
                    {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
                </div>
                {children}
            </main>
        </>
    )
}
