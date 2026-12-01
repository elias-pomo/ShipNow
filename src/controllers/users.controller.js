import { usersService } from '../services/users.service.js'
import { HTTP_STATUS } from '../constants/index.js'

export const usersController = {
  getAll: async (req, res) => {
    const users = await usersService.getAllUsers()
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: users })
  },

  getById: async (req, res) => {
    const user = await usersService.getUserById(req.params.uid)
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: user })
  },

  create: async (req, res) => {
    const user = await usersService.createUser(req.body)
    res.status(HTTP_STATUS.CREATED).json({ status: 'success', payload: user })
  },

  update: async (req, res) => {
    const user = await usersService.updateUser(req.params.uid, req.body)
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: user })
  },

  remove: async (req, res) => {
    const user = await usersService.deleteUser(req.params.uid)
    res.status(HTTP_STATUS.OK).json({ status: 'success', payload: user })
  }
}
