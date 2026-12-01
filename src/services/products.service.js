import { productsRepository } from '../repositories/products.repository.js'
import { PRODUCT_STATUS } from '../constants/index.js'
import { AppError } from '../utils/app-error.js'

// Reglas de negocio de productos. No conoce Express (req/res) ni Mongoose.

const ALLOWED_FIELDS = ['name', 'description', 'category', 'price', 'stock']

// Regla: el estado se deriva del stock. El cliente no lo elige.
const getStatusFromStock = (stock) =>
  stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK

// Se queda solo con los campos permitidos (evita que el cliente mande `status` o `_id`).
const pickAllowedFields = (data = {}) =>
  Object.fromEntries(Object.entries(data).filter(([key]) => ALLOWED_FIELDS.includes(key)))

const isNonNegativeNumber = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0

const validateProduct = (data, { partial = false } = {}) => {
  const requiredFields = ['name', 'category', 'price']

  if (!partial) {
    const missing = requiredFields.filter((field) => data[field] === undefined || data[field] === '')
    if (missing.length > 0) {
      throw AppError.badRequest(`Faltan campos obligatorios: ${missing.join(', ')}`)
    }
  }

  if (data.price !== undefined && !isNonNegativeNumber(data.price)) {
    throw AppError.badRequest('price debe ser un número mayor o igual a 0')
  }

  if (data.stock !== undefined && (!Number.isInteger(data.stock) || data.stock < 0)) {
    throw AppError.badRequest('stock debe ser un número entero mayor o igual a 0')
  }
}

export const productsService = {
  // Regla de negocio: el catálogo público solo muestra productos con stock.
  // El Service decide QUÉ se filtra; el Repository resuelve CÓMO consultarlo.
  getAvailableProducts: async () => {
    return productsRepository.getAll({ status: PRODUCT_STATUS.AVAILABLE })
  },

  getProductById: async (id) => {
    const product = await productsRepository.getById(id)
    if (!product) throw AppError.notFound(`No existe un producto con id ${id}`)
    return product
  },

  createProduct: async (data) => {
    const productData = pickAllowedFields(data)
    validateProduct(productData)

    const stock = productData.stock ?? 0
    return productsRepository.create({
      ...productData,
      stock,
      status: getStatusFromStock(stock)
    })
  },

  updateProduct: async (id, data) => {
    const changes = pickAllowedFields(data)
    if (Object.keys(changes).length === 0) {
      throw AppError.badRequest(`No hay campos para actualizar. Permitidos: ${ALLOWED_FIELDS.join(', ')}`)
    }
    validateProduct(changes, { partial: true })

    if (changes.stock !== undefined) {
      changes.status = getStatusFromStock(changes.stock)
    }

    const updated = await productsRepository.updateById(id, changes)
    if (!updated) throw AppError.notFound(`No existe un producto con id ${id}`)
    return updated
  },

  deleteProduct: async (id) => {
    const deleted = await productsRepository.deleteById(id)
    if (!deleted) throw AppError.notFound(`No existe un producto con id ${id}`)
    return deleted
  }
}
