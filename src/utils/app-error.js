import { HTTP_STATUS } from '../constants/index.js'

// Error de negocio con un status HTTP asociado.
// El Service lo lanza ("no existe", "datos inválidos") y el middleware de errores
// lo traduce a una respuesta. Así el Service no conoce `res`.
export class AppError extends Error {
  constructor (message, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
  }

  static badRequest (message) {
    return new AppError(message, HTTP_STATUS.BAD_REQUEST)
  }

  static notFound (message) {
    return new AppError(message, HTTP_STATUS.NOT_FOUND)
  }

  static conflict (message) {
    return new AppError(message, HTTP_STATUS.CONFLICT)
  }
}
