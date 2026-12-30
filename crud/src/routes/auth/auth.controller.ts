import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Post,
  SerializeOptions,
  UseInterceptors,
} from '@nestjs/common'
import { AuthService } from './auth.service.js'
import {
  LoginBodyDTO,
  LoginResDTO,
  RegisterBodyDTO,
  RegisterResDTO,
} from './auth.dto.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  // dùng SerializeOptions để chỉ định kiểu dữ liệu trả về là RegisterResDTO
  @SerializeOptions({ type: RegisterResDTO })
  @Post('register')
  async register(@Body() body: RegisterBodyDTO) {
    return this.authService.register(body)
  }

  @SerializeOptions({ type: LoginResDTO })
  @Post('login')
  async login(@Body() body: LoginBodyDTO) {
    console.log(body)
    return this.authService.login(body)
  }
}
