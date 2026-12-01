import { usersRepository } from '../repositories/users.repository.js'
import { USER_ROLES } from '../constants/index.js'
import { AppError } from '../utils/app-error.js'
import { hashPassword } from '../utils/password.js'

// Reglas de negocio de usuarios. No conoce Express ni Mongoose.

const CREATE_FIELDS = ['firstName', 'lastName', 'email', 'password', 'role']
// Email y contraseña no se cambian por este endpoint: van a tener su propio flujo (con auth).
const UPDATE_FIELDS = ['firstName', 'lastName', 'role']
const MIN_PASSWORD_LENGTH = 8
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const VALID_ROLES = Object.values(USER_ROLES)

const pickFields = (data = {}, allowed) =>
  Object.fromEntries(Object.entries(data).filter(([key]) => allowed.includes(key)))

const validateRole = (role) => {
  if (role !== undefined && !VALID_ROLES.includes(role)) {
    throw AppError.badRequest(`role inválido. Valores permitidos: ${VALID_ROLES.join(', ')}`)
  }
}

const validateNewUser = (data) => {
  const required = ['firstName', 'lastName', 'email', 'password']
  const missing = required.filter((field) => !data[field]?.toString().trim())
  if (missing.length > 0) {
    throw AppError.badRequest(`Faltan campos obligatorios: ${missing.join(', ')}`)
  }

  if (typeof data.email !== 'string' || typeof data.password !== 'string') {
    throw AppError.badRequest('email y password deben ser texto')
  }

  if (!EMAIL_REGEX.test(data.email)) {
    throw AppError.badRequest('El email no tiene un formato válido')
  }

  if (data.password.length < MIN_PASSWORD_LENGTH) {
    throw AppError.badRequest(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
  }

  validateRole(data.role)
}

export const usersService = {
  getAllUsers: async () => {
    return usersRepository.getAll()
  },

  getUserById: async (id) => {
    const user = await usersRepository.getById(id)
    if (!user) throw AppError.notFound(`No existe un usuario con id ${id}`)
    return user
  },

  createUser: async (data) => {
    const userData = pickFields(data, CREATE_FIELDS)
    validateNewUser(userData)

    // Regla de negocio: no puede haber dos usuarios con el mismo email.
    if (await usersRepository.existsByEmail(userData.email)) {
      throw AppError.conflict(`Ya existe un usuario con el email ${userData.email}`)
    }

    return usersRepository.create({
      ...userData,
      role: userData.role ?? USER_ROLES.USER,
      password: await hashPassword(userData.password)
    })
  },

  updateUser: async (id, data) => {
    const changes = pickFields(data, UPDATE_FIELDS)
    if (Object.keys(changes).length === 0) {
      throw AppError.badRequest(`No hay campos para actualizar. Permitidos: ${UPDATE_FIELDS.join(', ')}`)
    }
    validateRole(changes.role)

    const updated = await usersRepository.updateById(id, changes)
    if (!updated) throw AppError.notFound(`No existe un usuario con id ${id}`)
    return updated
  },

  deleteUser: async (id) => {
    const deleted = await usersRepository.deleteById(id)
    if (!deleted) throw AppError.notFound(`No existe un usuario con id ${id}`)
    return deleted
  }
}
