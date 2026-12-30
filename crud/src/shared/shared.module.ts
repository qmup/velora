import { Global, Module } from '@nestjs/common'
import { PrismaService } from './services/prisma.service.js'
import { ConfigModule } from '@nestjs/config'
import { HashingService } from './services/hashing.service.js'
import { TokenService } from './services/token.service.js'
import { JwtModule } from '@nestjs/jwt'

const sharedServices = [PrismaService, HashingService, TokenService]

@Global()
@Module({
  imports: [ConfigModule, JwtModule],
  providers: sharedServices,
  exports: sharedServices,
})
export class SharedModule {}
