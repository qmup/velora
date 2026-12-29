import { ConflictException, Injectable } from '@nestjs/common'
import { HashingService } from '../../shared/services/hashing.service.js'
import { PrismaService } from '../../shared/services/prisma.service.js'
import { Prisma } from '../../generated/prisma/client.js'
import { error } from 'console'
import { RegisterBodyDTO } from './auth.dto.js'

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly prismaService: PrismaService,
  ) {}
  async register(body: RegisterBodyDTO) {
    try {
      const hashedPassword = await this.hashingService.hash(body.password)
      const user = await this.prismaService.user.create({
        data: {
          email: body.email,
          password: hashedPassword,
          name: body.name,
        },
      })
      return { message: 'User registered successfully', data: user }
    } catch (error: any) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already exists')
      }
      throw new Error('Error registering user: ' + error.message)
    }
  }
}
