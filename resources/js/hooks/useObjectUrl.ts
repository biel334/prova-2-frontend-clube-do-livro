import { useEffect, useState } from "react"

/** Blob/File → URL temporária para o <img>. A limpeza revoga a URL (sem vazar memória) */
export function useObjectUrl(blob: Blob | null): string | null {
    const [url, setUrl] = useState<string | null>(null)

    useEffect(() => {
        if (!blob) {
            setUrl(null)
            return
        }
        const objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
        return () => URL.revokeObjectURL(objectUrl)
    }, [blob])

    return url
}
