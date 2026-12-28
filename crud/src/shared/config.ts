import fs from 'fs'
import { plainToInstance } from 'class-transformer'
import { IsString, validateSync } from 'class-validator'
// kiểm tra coi có .env chưa

if (!fs.existsSync('.env')) {
  console.error('File .env not found')
  process.exit(1)
}

class ConfigSchema {
  DATABASE_URL: string
  @IsString()
  ACCESS_TOKEN_SECRET: string
  @IsString()
  ACCESS_TOKEN_EXPIRES_IN: string
  @IsString()
  REFRESH_TOKEN_SECRET: string
  @IsString()
  REFRESH_TOKEN_EXPIRES_IN: string
}

const configServer = plainToInstance(ConfigSchema, process.env, {
  enableImplicitConversion: true,
})
const error = validateSync(configServer)
if (error.length > 0) {
  console.error(
    'Invalid .env configuration:',
    error.map((e) => Object.values(e.constraints || {}).join(', ')).join('; '),
  )
  process.exit(1)
}

const envConfig = configServer as ConfigSchema
export default envConfig
