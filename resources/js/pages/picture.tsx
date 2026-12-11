import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Loading, ErrorAlert, SuccessAlert } from "../components/Status"
import { useAxios } from "../hooks/useAxios"
import { useObjectUrl } from "../hooks/useObjectUrl"
import { getMeApi } from "../api/meApi"
import { getPictureApi, uploadPictureApi } from "../api/pictureApi"
import { getErrorMessage } from "../utils/getErrorMessage"

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"]
const MAX_SIZE_MB = 5

const extensionOf = (fileName: string): string => fileName.split(".").pop()?.toLowerCase() ?? ""

/** V4 · Upload da foto: preview antes de enviar, valida a extensão, envia (FormData) e mostra (blob) */
function PictureApp() {
    const { data: me, isLoading: isLoadingMe } = useAxios(getMeApi)
    const [savedPicture, setSavedPicture] = useState<Blob | null>(null)
    const [selected, setSelected] = useState<File | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isUploading, setIsUploading] = useState(false)
    const [isLoadingPicture, setIsLoadingPicture] = useState(false)
    const [version, setVersion] = useState(0)
    const inputRef = useRef<HTMLInputElement>(null)

    const previewUrl = useObjectUrl(selected)
    const savedUrl = useObjectUrl(savedPicture)

    // Baixa a foto atual com o Axios (a rota exige o cookie; <img src> sozinho não serviria)
    const pictureName = me?.picture ?? null
    useEffect(() => {
        if (!pictureName) {
            return
        }
        const controller = new AbortController()
        const load = async () => {
            setIsLoadingPicture(true)
            try {
                setSavedPicture(await getPictureApi(controller.signal))
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(getErrorMessage(err, "Não foi possível carregar a foto."))
                }
            }
            setIsLoadingPicture(false)
        }
        load()
        return () => controller.abort()
    }, [pictureName, version])

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        setError("")
        setSuccess("")
        const file = event.target.files?.[0] ?? null
        if (!file) {
            setSelected(null)
            return
        }
        if (!ALLOWED_EXTENSIONS.includes(extensionOf(file.name))) {
            setError(`Extensão inválida. Use: ${ALLOWED_EXTENSIONS.join(", ")}.`)
            setSelected(null)
            event.target.value = ""
            return
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`A imagem pode ter no máximo ${MAX_SIZE_MB} MB.`)
            setSelected(null)
            event.target.value = ""
            return
        }
        setSelected(file)
    }

    const handleChooseClick = () => inputRef.current?.click()

    const handleCancelClick = () => {
        setSelected(null)
        if (inputRef.current) {
            inputRef.current.value = ""
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!selected) {
            setError("Escolha uma imagem primeiro.")
            return
        }
        setIsUploading(true)
        setError("")
        try {
            await uploadPictureApi(selected)
            setSavedPicture(await getPictureApi())
            setVersion((current) => current + 1)
            setSuccess("Foto atualizada!")
            handleCancelClick()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível enviar a imagem."))
        }
        setIsUploading(false)
    }

    const shownUrl = previewUrl ?? savedUrl

    return (
        <Page active="picture" title="Minha foto" subtitle="JPG, JPEG, PNG, GIF ou WEBP, até 5 MB.">
            <div className="card card-body">
                {(isLoadingMe || isLoadingPicture) && <Loading label="Carregando sua foto..." />}
                <ErrorAlert message={error} />
                <SuccessAlert message={success} />
                <form className="d-flex flex-column flex-md-row align-items-center gap-4" onSubmit={handleSubmit}>
                    <div className="text-center">
                        {shownUrl && <img src={shownUrl} alt="Sua foto" className="picture-preview" />}
                        {!shownUrl && <div className="picture-placeholder">sem foto</div>}
                        {previewUrl && <p className="small text-muted mt-2 mb-0">Pré-visualização (ainda não enviada)</p>}
                    </div>
                    <div className="d-flex flex-column gap-2">
                        <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp" className="d-none" onChange={handleFileChange} />
                        <button type="button" className="btn btn-outline-secondary" onClick={handleChooseClick}>Escolher imagem</button>
                        {selected && <small className="text-muted">{selected.name}</small>}
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary" disabled={!selected || isUploading}>{isUploading ? "Enviando..." : "Enviar foto"}</button>
                            {selected && <button type="button" className="btn btn-link" onClick={handleCancelClick}>Cancelar</button>}
                        </div>
                    </div>
                </form>
            </div>
        </Page>
    )
}

mountPage(<PictureApp />)
