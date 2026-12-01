import mongoose from 'mongoose'
import { ProductModel } from '../models/product.model.js'



const DEFAULT_PROJECTION = '-__v'
// Orden por defecto: los más nuevos primero.
const DEFAULT_SORT = { createdAt: -1 }

const isValidId = (id) => mongoose.isValidObjectId(id)

export const productsRepository = {
  getAll: async (filter = {}) => {
    return ProductModel.find(filter, DEFAULT_PROJECTION).sort(DEFAULT_SORT).lean()
  },

  getById: async (id) => {
    if (!isValidId(id)) return null
    return ProductModel.findById(id, DEFAULT_PROJECTION).lean()
  },

  create: async (productData) => {
    const product = await ProductModel.create(productData)
    const { __v, ...productObject } = product.toObject()
    return productObject
  },

  updateById: async (id, changes) => {
    if (!isValidId(id)) return null
    return ProductModel.findByIdAndUpdate(id, changes, {
      returnDocument: 'after',
      runValidators: true,
      projection: DEFAULT_PROJECTION
    }).lean()
  },

  deleteById: async (id) => {
    if (!isValidId(id)) return null
    return ProductModel.findByIdAndDelete(id, { projection: DEFAULT_PROJECTION }).lean()
  }
}
