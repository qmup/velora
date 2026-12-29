import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Post,
  SerializeOptions,
  UseInterceptors,
} from '@nestjs/common'
import { AuthService } from './auth.service.js'
import { RegisterBodyDTO, RegisterResDTO } from './auth.dto.js'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  // dùng SerializeOptions để chỉ định kiểu dữ liệu trả về là RegisterResDTO
  @SerializeOptions({ type: RegisterResDTO })
  @Post('register')
  async register(@Body() body: RegisterBodyDTO) {
    return this.authService.register(body)
  }
}
