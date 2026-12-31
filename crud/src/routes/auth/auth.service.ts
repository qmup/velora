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
    if (body.password !== body.confirmPassword) {
      throw new UnprocessableEntityException([
        { field: 'confirmPassword', message: 'Passwords do not match' },
      ])
    }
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

  async refreshToken(body: { refreshToken: string }) {
    try {
      // 1. Kiểm tra xem refresh token có hợp lệ không
      const { userId } = await this.tokenService.verifyRefreshToken(
        body.refreshToken,
      )
      // 2. Kiểm tra xem refresh token có tồn tại trong cơ sở dữ liệu không
      const storedRefreshToken =
        await this.prismaService.refreshToken.findUniqueOrThrow({
          where: { token: body.refreshToken },
        })
      if (!storedRefreshToken) {
        throw new UnauthorizedException('Refresh token not found')
      }
      // 3. Kiểm tra xem refresh token có hết hạn không
      if (storedRefreshToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Refresh token has expired')
      }
      // 4. Nếu refresh token hợp lệ, tạo access token mới và refresh token mới
      const tokens = await this.generateTokens({ userId })
      await this.prismaService.refreshToken.delete({
        where: { token: body.refreshToken },
      })
      return tokens
    } catch (error) {
      // Trường hợp đã refresh token rồi, thông báo cho user biết rằng refresh token đã revoked hoặc hết hạn
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new UnauthorizedException(
          'Refresh token is invalid or has expired',
        )
      }
      throw new UnauthorizedException('Invalid refresh token')
    }
  }
}
