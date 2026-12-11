import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent, MouseEvent } from "react"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import { isCancel } from "axios"
import { mountPage } from "./mountPage"
import { Page } from "../components/Page"
import { Loading, ErrorAlert, Empty } from "../components/Status"
import { Avatar } from "../components/Avatar"
import { useAxios } from "../hooks/useAxios"
import { getMeApi } from "../api/meApi"
import { listMyClubsApi } from "../api/membershipApi"
import { clubMessagesApi } from "../api/clubApi"
import { getErrorMessage } from "../utils/getErrorMessage"
import { formatTime } from "../utils/format"
import type { Club, Message } from "../types/models"
import type { ClientToServerEvents, OnlineUser, ServerToClientEvents } from "../types/chat"

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

type Typer = { userId: number; name: string }

const TYPING_THROTTLE_MS = 1500
const TYPING_VISIBLE_MS = 3000

const typingLabel = (typers: Typer[]): string => {
    if (typers.length === 0) {
        return ""
    }
    if (typers.length === 1) {
        return `${typers[0].name} está digitando…`
    }
    return `${typers.map(({ name }) => name).join(", ")} estão digitando…`
}

/** V9 · Chat da sala: só aparecem os clubes com os quais o usuário tem a N×N */
function ChatApp() {
    const { data: me } = useAxios(getMeApi)
    const { data: clubs, error: clubsError, isLoading: isLoadingClubs } = useAxios<Club[]>(listMyClubsApi)
    const [roomId, setRoomId] = useState<number | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [online, setOnline] = useState<OnlineUser[]>([])
    const [typers, setTypers] = useState<Typer[]>([])
    const [text, setText] = useState("")
    const [isConnected, setIsConnected] = useState(false)
    const [isLoadingHistory, setIsLoadingHistory] = useState(false)
    const [error, setError] = useState("")

    // Referências: o socket e a sala atual vivem fora da renderização; o feed é um elemento para rolar
    const socketRef = useRef<ChatSocket | null>(null)
    const roomRef = useRef<number | null>(null)
    const feedRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const lastTypingRef = useRef(0)
    const typingTimersRef = useRef(new Map<number, ReturnType<typeof setTimeout>>())
    const myIdRef = useRef<number | null>(null)

    useEffect(() => {
        myIdRef.current = me?.id ?? null
    }, [me])

    // Efeito 1: abre o túnel (o cookie auth_token vai no handshake); a limpeza desconecta
    useEffect(() => {
        const socket: ChatSocket = io({ withCredentials: true, transports: ["websocket"] })
        const timers = typingTimersRef.current

        const onConnect = () => {
            setIsConnected(true)
            setError("")
            // Reconectou: entra de novo na sala que estava aberta
            if (roomRef.current !== null) {
                socket.emit("chat:join", { roomId: roomRef.current })
            }
        }
        const onDisconnect = () => setIsConnected(false)
        const onConnectError = (err: Error) => setError(`Websocket recusou a conexão: ${err.message}`)

        const onOnline: ServerToClientEvents["chat:online"] = ({ roomId: room, users }) => {
            if (room !== roomRef.current) {
                return
            }
            setOnline(users)
        }

        const onMessage: ServerToClientEvents["chat:message"] = (message) => {
            if (message.roomId !== roomRef.current) {
                return
            }
            setMessages((current) => [...current, message])
            setTypers((current) => current.filter(({ userId }) => userId !== message.userId))
        }

        const onTyping: ServerToClientEvents["chat:typing"] = ({ roomId: room, userId, name }) => {
            if (room !== roomRef.current || userId === myIdRef.current) {
                return
            }
            setTypers((current) => [...current.filter((typer) => typer.userId !== userId), { userId, name }])
            clearTimeout(timers.get(userId))
            timers.set(userId, setTimeout(() => {
                setTypers((current) => current.filter((typer) => typer.userId !== userId))
            }, TYPING_VISIBLE_MS))
        }

        const onChatError: ServerToClientEvents["chat:error"] = ({ message }) => setError(message)

        socket.on("connect", onConnect)
        socket.on("disconnect", onDisconnect)
        socket.on("connect_error", onConnectError)
        socket.on("chat:online", onOnline)
        socket.on("chat:message", onMessage)
        socket.on("chat:typing", onTyping)
        socket.on("chat:error", onChatError)
        socketRef.current = socket

        return () => {
            socket.removeAllListeners()
            socket.disconnect()
            socketRef.current = null
            timers.forEach((timer) => clearTimeout(timer))
            timers.clear()
        }
    }, [])

    // Efeito 2: trocou de sala → carrega o histórico (cancelável) e emite chat:join
    useEffect(() => {
        roomRef.current = roomId
        setMessages([])
        setOnline([])
        setTypers([])
        if (roomId === null) {
            return
        }

        socketRef.current?.emit("chat:join", { roomId })

        const controller = new AbortController()
        const loadHistory = async () => {
            setIsLoadingHistory(true)
            try {
                const history = await clubMessagesApi(roomId, controller.signal)
                const lastSentAt = history.at(-1)?.sentAt ?? 0
                setMessages((live) => [...history, ...live.filter(({ sentAt }) => sentAt > lastSentAt)])
                setIsLoadingHistory(false)
                inputRef.current?.focus()
            } catch (err) {
                if (isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err, "Não foi possível carregar o histórico."))
                setIsLoadingHistory(false)
            }
        }
        loadHistory()
        return () => controller.abort()
    }, [roomId])

    // Efeito 3: mensagem nova → rola só a caixa do chat até o fim
    useEffect(() => {
        const feed = feedRef.current
        if (!feed) {
            return
        }
        feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" })
    }, [messages, typers])

    const handleRoomClick = (event: MouseEvent<HTMLButtonElement>) => {
        setError("")
        setRoomId(Number(event.currentTarget.dataset.id))
    }

    // Digitando: avisa a sala, no máximo uma vez a cada 1,5 s
    const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value)
        const now = Date.now()
        if (roomId === null || now - lastTypingRef.current < TYPING_THROTTLE_MS) {
            return
        }
        lastTypingRef.current = now
        socketRef.current?.emit("chat:typing", { roomId })
    }

    // Enviar: a mensagem só aparece quando VOLTA do exchange (igual para todo mundo)
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmed = text.trim()
        if (!trimmed || roomId === null || !isConnected) {
            return
        }
        socketRef.current?.emit("chat:message", { roomId, text: trimmed })
        setText("")
        lastTypingRef.current = 0
    }

    const myClubs = clubs ?? []
    const currentClub = myClubs.find(({ id }) => id === roomId) ?? null

    return (
        <Page active="chat" title="Chat dos clubes" subtitle="Escolha um clube de que você participa e converse em tempo real.">
            <ErrorAlert message={error || clubsError} />
            <div className="row g-4">
                <aside className="col-lg-3">
                    <div className="card">
                        <div className="card-header bg-transparent d-flex justify-content-between align-items-center">
                            <strong>Minhas salas</strong>
                            <span className={`badge ${isConnected ? "text-bg-success" : "text-bg-secondary"}`}>{isConnected ? "conectado" : "conectando…"}</span>
                        </div>
                        <div className="list-group list-group-flush">
                            {isLoadingClubs && <div className="px-3"><Loading /></div>}
                            {!isLoadingClubs && myClubs.length === 0 && (
                                <div className="p-3 small text-muted">Você não participa de nenhum clube. <a href="/membership">Entre em um</a>.</div>
                            )}
                            {myClubs.map((club) => (
                                <button
                                    key={club.id}
                                    type="button"
                                    data-id={club.id}
                                    className={`list-group-item list-group-item-action ${club.id === roomId ? "active" : ""}`}
                                    onClick={handleRoomClick}
                                >
                                    {club.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                <section className="col-lg-6">
                    <div className="card">
                        <div className="card-header bg-transparent">
                            <strong>{currentClub ? `# ${currentClub.name}` : "Nenhuma sala aberta"}</strong>
                            {currentClub?.current_book && <span className="small text-muted ms-2">📖 {currentClub.current_book}</span>}
                        </div>
                        <div ref={feedRef} className="card-body chat-feed">
                            {roomId === null && <Empty>Escolha uma sala ao lado.</Empty>}
                            {roomId !== null && isLoadingHistory && <Loading label="Carregando mensagens..." />}
                            {roomId !== null && !isLoadingHistory && messages.length === 0 && <Empty>Nenhuma mensagem ainda. Puxe o assunto!</Empty>}
                            {messages.map((message) => {
                                const isMine = message.userId === me?.id
                                return (
                                    <div key={`${message.sentAt}-${message.userId}-${message.id ?? message.text}`} className={`d-flex flex-column mb-2 ${isMine ? "align-items-end" : "align-items-start"}`}>
                                        <small className="text-muted">{isMine ? "você" : message.name} · {formatTime(message.sentAt)}</small>
                                        <span className={`chat-bubble rounded-3 px-3 py-2 ${isMine ? "chat-bubble-mine" : "chat-bubble-other"}`}>{message.text}</span>
                                    </div>
                                )
                            })}
                        </div>
                        <div className="px-3 small text-muted fst-italic typing">{typingLabel(typers)}</div>
                        <form className="card-footer d-flex gap-2 bg-transparent" onSubmit={handleSubmit}>
                            <input
                                ref={inputRef}
                                className="form-control"
                                placeholder={roomId === null ? "Escolha uma sala primeiro" : "Escreva uma mensagem..."}
                                value={text}
                                onChange={handleTextChange}
                                maxLength={1000}
                                disabled={roomId === null}
                            />
                            <button type="submit" className="btn btn-primary" disabled={roomId === null || !isConnected || !text.trim()}>Enviar</button>
                        </form>
                    </div>
                </section>

                <aside className="col-lg-3">
                    <div className="card">
                        <div className="card-header bg-transparent"><strong>Online na sala ({online.length})</strong></div>
                        <ul className="list-group list-group-flush">
                            {online.length === 0 && <li className="list-group-item small text-muted">Ninguém por aqui.</li>}
                            {online.map((user) => (
                                <li key={user.id} className="list-group-item d-flex align-items-center gap-2">
                                    <Avatar name={user.name} size={28} />
                                    <span>{user.name}{user.id === me?.id ? " (você)" : ""}</span>
                                    <span className="ms-auto text-success">●</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </Page>
    )
}

mountPage(<ChatApp />)
