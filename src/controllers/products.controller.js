import { productsService } from '../services/products.service.js'
import { HTTP_STATUS } from '../constants/index.js'

export const productsController = {
  getAll: async (req, res) => {
    const products = await productsService.getAvailableProducts()
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: products })
  },

  getById: async (req, res) => {
    const product = await productsService.getProductById(req.params.pid)
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: product })
  },

  create: async (req, res) => {
    const product = await productsService.createProduct(req.body)
    res.status(HTTP_STATUS.CREATED).json({ status: 'success', payload: product })
  },

  update: async (req, res) => {
    const product = await productsService.updateProduct(req.params.pid, req.body)
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: product })
  },

  remove: async (req, res) => {
    const product = await productsService.deleteProduct(req.params.pid)
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: product })
  }
}
