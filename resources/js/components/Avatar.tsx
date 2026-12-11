import { initials } from "../utils/format"

type AvatarProps = { name: string; src?: string | null; size?: number }

export function Avatar({ name, src, size = 40 }: AvatarProps) {
    const style = { width: size, height: size, fontSize: size * 0.38 }
    if (src) {
        return <img src={src} alt={`Foto de ${name}`} className="avatar" style={style} />
    }
    return <span className="avatar avatar-initials" style={style} aria-hidden="true">{initials(name)}</span>
}
