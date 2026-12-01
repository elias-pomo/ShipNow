import mongoose from 'mongoose'


export const connectDB = async (mongoUri) => {
  await mongoose.connect(mongoUri)
  console.log('Conectado a MongoDB')
}

export const disconnectDB = async () => {
  await mongoose.disconnect()
}
