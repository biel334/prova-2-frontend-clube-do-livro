import type { ReactNode } from "react"

export type Column<T> = {
    key: string
    header: string
    render: (row: T) => ReactNode
    className?: string
}

type TableProps<T> = {
    columns: Column<T>[]
    rows: T[]
    rowKey: (row: T) => number | string
}

/** Componente genérico: a mesma tabela tipada serve para usuários, clubes ou qualquer T */
export function Table<T>({ columns, rows, rowKey }: TableProps<T>) {
    return (
        <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
                <thead>
                    <tr>
                        {columns.map((column) => <th key={column.key} className={column.className}>{column.header}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={rowKey(row)}>
                            {columns.map((column) => <td key={column.key} className={column.className}>{column.render(row)}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
