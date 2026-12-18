import { config as loadEnv } from 'dotenv'
import { defineConfig } from 'prisma/config'

if (!process.env.DATABASE_URL) {
  loadEnv({ path: '.env.development.local', override: true })
  if (!process.env.DATABASE_URL) loadEnv()
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: 'tsx prisma/seed.ts',
  },
})
