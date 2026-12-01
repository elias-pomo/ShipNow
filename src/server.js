// Punto de entrada. Importar config primero hace que las variables se validen
// antes que cualquier otra cosa: si falta alguna, la app no arranca.
import { config } from './config/env.config.js'
import { connectDB } from './config/db.config.js'
import app from './app.js'

const startServer = async () => {
  try {
    await connectDB(config.mongoUri)
    app.listen(config.port, () => {
      console.log(`Servidor ShipNow ejecutándose en el puerto ${config.port} (${config.nodeEnv})`)
    })
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message)
    process.exit(1)
  }
}

startServer()
