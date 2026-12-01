import dotenv from 'dotenv'

dotenv.config({ quiet: true })

// Único archivo del proyecto que lee process.env.
// El resto de la app importa `config` y nunca toca process.env directamente.

const REQUIRED_ENV_VARS = ['PORT', 'MONGODB_URI', 'NODE_ENV']
const VALID_ENVIRONMENTS = ['development', 'production', 'test']

const missingVars = REQUIRED_ENV_VARS.filter((name) => !process.env[name]?.trim())

if (missingVars.length > 0) {
  throw new Error(
    `Faltan variables de entorno obligatorias: ${missingVars.join(', ')}. ` +
    'Revisá tu archivo .env (usá .env.example como guía).'
  )
}

const port = Number(process.env.PORT)

if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`PORT debe ser un número entero positivo. Valor recibido: "${process.env.PORT}"`)
}

if (!VALID_ENVIRONMENTS.includes(process.env.NODE_ENV)) {
  throw new Error(
    `NODE_ENV debe ser uno de: ${VALID_ENVIRONMENTS.join(', ')}. Valor recibido: "${process.env.NODE_ENV}"`
  )
}

export const config = Object.freeze({
  port,
  mongoUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV,
  isProduction: process.env.NODE_ENV === 'production'
})
