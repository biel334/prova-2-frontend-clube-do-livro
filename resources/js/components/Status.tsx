type LoadingProps = { label?: string }

export function Loading({ label = "Carregando..." }: LoadingProps) {
    return (
        <div className="d-flex align-items-center gap-2 text-muted py-3" role="status">
            <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
            <span>{label}</span>
        </div>
    )
}

type MessageProps = { message: string; onClose?: () => void }

export function ErrorAlert({ message, onClose }: MessageProps) {
    if (!message) {
        return null
    }
    return (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
            <span>{message}</span>
            {onClose && <button type="button" className="btn-close" aria-label="Fechar" onClick={onClose}></button>}
        </div>
    )
}

export function SuccessAlert({ message, onClose }: MessageProps) {
    if (!message) {
        return null
    }
    return (
        <div className="alert alert-success d-flex justify-content-between align-items-center" role="status">
            <span>{message}</span>
            {onClose && <button type="button" className="btn-close" aria-label="Fechar" onClick={onClose}></button>}
        </div>
    )
}

type EmptyProps = { children: string }

export function Empty({ children }: EmptyProps) {
    return <p className="text-muted fst-italic py-3 mb-0">{children}</p>
}
