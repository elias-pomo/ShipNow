import { HTTP_STATUS } from '../constants/index.js'
import { AppError } from '../utils/app-error.js'

export const notFoundHandler = (req, res) => {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    status: 'error',
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  })
}

export const errorHandler = (error, req, res, next) => {
  // JSON mal formado en el body.
  if (error.type === 'entity.parse.failed') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ status: 'error', error: 'El body no es un JSON válido' })
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ status: 'error', error: error.message })
  }

  console.error(error)
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ status: 'error', error: 'Error interno del servidor' })
}
