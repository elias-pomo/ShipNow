import { Router } from 'express'
import { productsController } from '../controllers/products.controller.js'

// Solo conecta cada path con su método del Controller.
const router = Router()

router.get('/', productsController.getAll)
router.get('/:pid', productsController.getById)
router.post('/', productsController.create)
router.put('/:pid', productsController.update)
router.delete('/:pid', productsController.remove)

export default router
