const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const isEmail = (value) => EMAIL.test(String(value ?? '').trim())

export const isFilled = (value) => String(value ?? '').trim().length > 0

export const toPositiveInt = (value) => {
    const number = Number(value)
    return (Number.isInteger(number) && number > 0) ? number : null
}
