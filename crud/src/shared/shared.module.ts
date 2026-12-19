import { Global, Module } from '@nestjs/common'
import { PrismaService } from './services/prisma.service.js'
import { ConfigModule } from '@nestjs/config'

const sharedServices = [PrismaService]

@Global()
@Module({
  imports: [ConfigModule],
  providers: sharedServices,
  exports: sharedServices,
})
export class SharedModule {}
