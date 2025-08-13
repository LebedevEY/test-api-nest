import { Body, Controller, Post } from '@nestjs/common'
import { AuthService } from './auth.service'
import { ApiTags } from '@nestjs/swagger'
import { AuthDto } from './dto/auth.dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: AuthDto) {
    return this.auth.login(dto.login, dto.password)
  }

  @Post('register')
  register(@Body() dto: AuthDto) {
    return this.auth.register(dto.login, dto.password)
  }
}
