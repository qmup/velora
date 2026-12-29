import { Body, Controller, Post } from '@nestjs/common'
import { AuthService } from './auth.service.js'
import { RegisterBodyDTO } from './auth.dto.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('register')
  async register(@Body() body: RegisterBodyDTO) {
    return this.authService.register(body)
  }
}
