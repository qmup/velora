import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common'
import { HashingService } from '../../shared/services/hashing.service.js'
import { PrismaService } from '../../shared/services/prisma.service.js'
import { Prisma } from '../../generated/prisma/client.js'
import { LoginBodyDTO, RegisterBodyDTO } from './auth.dto.js'
import { TokenService } from '../../shared/services/token.service.js'

@Injectable()
export class AuthService {
  constructor(
    private readonly hashingService: HashingService,
    private readonly prismaService: PrismaService,
    private readonly tokenService: TokenService,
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
      return user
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

  async login(body: LoginBodyDTO) {
    console.log(body)
    const user = await this.prismaService.user.findUnique({
      where: { email: body.email },
    })
    if (!user) {
      throw new UnauthorizedException('User not found')
    }
    const isMatch = await this.hashingService.compare(
      body.password,
      user.password,
    )
    if (!isMatch) {
      throw new UnprocessableEntityException([
        { field: 'password', message: 'Password is incorrect' },
      ])
    }

    const tokens = await this.generateTokens({ userId: user.id })
    return tokens
  }

  async generateTokens(payload: { userId: number }) {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.signAccessToken(payload),
      this.tokenService.signRefreshToken(payload),
    ])
    const decodedRefreshToken =
      await this.tokenService.verifyRefreshToken(refreshToken)

    await this.prismaService.refreshToken.create({
      data: {
        token: refreshToken,
        userId: payload.userId,
        expiresAt: new Date(decodedRefreshToken.exp * 1000), // Convert exp to milliseconds
      },
    })

    return { accessToken, refreshToken }
  }
}
