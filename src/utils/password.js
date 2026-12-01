import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

// Hash de contraseñas con scrypt, que viene incluido en Node (no requiere dependencias).
// Nunca se guarda una contraseña en texto plano.

const scryptAsync = promisify(scrypt)
const KEY_LENGTH = 64

export const hashPassword = async (password) => {
  const salt = randomBytes(16).toString('hex')
  const derivedKey = await scryptAsync(password, salt, KEY_LENGTH)
  return `${salt}:${derivedKey.toString('hex')}`
}

// Se va a usar cuando se agregue el login.
export const verifyPassword = async (password, storedHash) => {
  const [salt, key] = storedHash.split(':')
  const derivedKey = await scryptAsync(password, salt, KEY_LENGTH)
  return timingSafeEqual(Buffer.from(key, 'hex'), derivedKey)
}
