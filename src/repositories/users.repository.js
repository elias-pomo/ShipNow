import mongoose from 'mongoose'
import { UserModel } from '../models/user.model.js'


const DEFAULT_PROJECTION = '-password -__v'
const DEFAULT_SORT = { createdAt: -1 }

const isValidId = (id) => mongoose.isValidObjectId(id)

const toSafeObject = (userDocument) => {
  const { password, __v, ...safeUser } = userDocument.toObject()
  return safeUser
}

export const usersRepository = {
  getAll: async (filter = {}) => {
    return UserModel.find(filter, DEFAULT_PROJECTION).sort(DEFAULT_SORT).lean()
  },

  getById: async (id) => {
    if (!isValidId(id)) return null
    return UserModel.findById(id, DEFAULT_PROJECTION).lean()
  },

  existsByEmail: async (email) => {
    const user = await UserModel.exists({ email: email.trim().toLowerCase() })
    return Boolean(user)
  },

  create: async (userData) => {
    const user = await UserModel.create(userData)
    return toSafeObject(user)
  },

  updateById: async (id, changes) => {
    if (!isValidId(id)) return null
    return UserModel.findByIdAndUpdate(id, changes, {
      returnDocument: 'after',
      runValidators: true,
      projection: DEFAULT_PROJECTION
    }).lean()
  },

  deleteById: async (id) => {
    if (!isValidId(id)) return null
    return UserModel.findByIdAndDelete(id, { projection: DEFAULT_PROJECTION }).lean()
  }
}
