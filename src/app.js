import express from 'express'
import apiRouter from './routes/index.js'
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js'

// app.js arma la aplicación (middlewares y rutas) pero NO la levanta ni se conecta a la base.
// Eso queda en server.js. Separarlo permite importar `app` en los tests sin abrir un puerto.
const app = express()

app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a ShipNow API' })
})

app.use('/api', apiRouter)

// Siempre al final: primero lo que no matcheó ninguna ruta, después los errores.
app.use(notFoundHandler)
app.use(errorHandler)

export default app
