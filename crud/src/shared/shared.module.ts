import { Global, Module } from '@nestjs/common'
import { PrismaService } from './services/prisma.service.js'
import { ConfigModule } from '@nestjs/config'
import { HashingService } from './services/hashing.service.js'

const sharedServices = [PrismaService, HashingService]

@Global()
@Module({
  imports: [ConfigModule],
  providers: sharedServices,
  exports: sharedServices,
})
export class SharedModule {}
