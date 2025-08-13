import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { UsersService } from '../users/users.service'
import * as bcrypt from 'bcrypt'

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService, private readonly jwt: JwtService) {}

  async validateUser(login: string, password: string) {
    const user = await this.users.findByLoginWithPassword(login)
    if (!user) throw new UnauthorizedException({
        "error": "INVALID_LOGIN",
        "message": "Пользователь не найден"
    })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) throw new UnauthorizedException({
        "error": "INVALID_PASSWORD",
        "message": "Неверный пароль"
    })
    return { id: user.id, login: user.login }
  }

  async login(login: string, password: string) {
    const u = await this.validateUser(login, password)
    const payload = { sub: u.id, login: u.login }
    const access_token = await this.jwt.signAsync(payload)
    return { access_token }
  }

  async register(login: string, password: string) {
    const existing = await this.users.findByLoginWithPassword(login)
    if (existing) throw new ConflictException('Пользователь уже существует')
    const created = await this.users.create({ login, password })
    const payload = { sub: created.id, login: created.login }
    const access_token = await this.jwt.signAsync(payload)
    return { access_token }
  }
}
