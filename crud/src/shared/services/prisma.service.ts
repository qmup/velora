import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../../generated/prisma/client.js'

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService) {
    const rawUrl = configService.getOrThrow<string>('DATABASE_URL')
    // Normalize `file://` (used by Prisma Studio) to `file:` for @prisma/adapter-better-sqlite3
    const url = rawUrl.replace(/^file:\/\//, 'file:')
    const adapter = new PrismaBetterSqlite3({ url })
    super({ adapter })
  }

  async onModuleInit() {
    await this.$connect()
  }

  async onModuleDestroy() {
    await this.$disconnect()
  }
}
