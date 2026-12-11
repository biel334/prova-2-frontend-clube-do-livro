import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Table } from "../components/Table"
import type { Column } from "../components/Table"
import { Pagination, CacheBadge } from "../components/Pagination"
import { Loading, ErrorAlert, Empty } from "../components/Status"
import { Avatar } from "../components/Avatar"
import { usePaginated } from "../hooks/usePaginated"
import { userApi } from "../api/userApi"
import { formatDate } from "../utils/format"
import type { User } from "../types/models"

const COLUMNS: Column<User>[] = [
    { key: "id", header: "#", render: ({ id }) => id, className: "text-muted" },
    {
        key: "name",
        header: "Leitor",
        render: ({ name }) => (
            <span className="d-flex align-items-center gap-2"><Avatar name={name} size={32} /> {name}</span>
        )
    },
    { key: "email", header: "E-mail", render: ({ email }) => email },
    { key: "picture", header: "Foto", render: ({ picture }) => (picture ? "📷 sim" : "—") },
    { key: "created_at", header: "Desde", render: ({ created_at }) => formatDate(created_at) }
]

/** V2 · Lista paginada de usuários (com o selo HIT/MISS do Redis) */
function UsersApp() {
    const { page, items, total, hasNext, hasPrevious, cache, isLoading, error, goNext, goPrevious } = usePaginated<User>(userApi.list, 10)

    const handlePrevious = () => goPrevious()
    const handleNext = () => goNext()

    return (
        <Page active="users" title="Leitores" subtitle="Todo mundo que faz parte do Clube do Livro.">
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center bg-transparent">
                    <strong>Diretório</strong>
                    <CacheBadge cache={cache} />
                </div>
                <div className="card-body">
                    <ErrorAlert message={error} />
                    {isLoading && <Loading />}
                    {!isLoading && !error && items.length === 0 && <Empty>Nenhum leitor cadastrado.</Empty>}
                    {!isLoading && items.length > 0 && <Table columns={COLUMNS} rows={items} rowKey={({ id }) => id} />}
                    <Pagination page={page} total={total} hasNext={hasNext} hasPrevious={hasPrevious} isLoading={isLoading} onPrevious={handlePrevious} onNext={handleNext} />
                </div>
            </div>
        </Page>
    )
}

mountPage(<UsersApp />)
