import { Test } from '@nestjs/testing'
import { AuthService } from './auth.service'
import { UsersService } from '../users/users.service'
import { JwtService } from '@nestjs/jwt'
import { UnauthorizedException, ConflictException } from '@nestjs/common'

describe('AuthService', () => {
  let service: AuthService
  let users: jest.Mocked<UsersService>
  let jwt: jest.Mocked<JwtService>

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: { findByLoginWithPassword: jest.fn(), create: jest.fn() } },
        { provide: JwtService, useValue: { signAsync: jest.fn() } }
      ]
    }).compile()

    service = moduleRef.get(AuthService)
    users = moduleRef.get(UsersService)
    jwt = moduleRef.get(JwtService)
  })

  it('validateUser возвращает пользователя при корректных данных', async () => {
    users.findByLoginWithPassword.mockResolvedValue({ id: 1, login: 'u', password: 'hash' } as any)
    const compareSpy = jest.spyOn(require('bcrypt'), 'compare').mockResolvedValue(true)
    const res = await service.validateUser('u', 'p')
    expect(res).toEqual({ id: 1, login: 'u' })
    expect(compareSpy).toHaveBeenCalled()
  })

  it('validateUser кидает INVALID_LOGIN при отсутствии пользователя', async () => {
    users.findByLoginWithPassword.mockResolvedValue(null as any)
    await expect(service.validateUser('u', 'p')).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('validateUser кидает INVALID_PASSWORD при неверном пароле', async () => {
    users.findByLoginWithPassword.mockResolvedValue({ id: 1, login: 'u', password: 'hash' } as any)
    jest.spyOn(require('bcrypt'), 'compare').mockResolvedValue(false)
    await expect(service.validateUser('u', 'p')).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('login возвращает access_token', async () => {
    jest.spyOn(service, 'validateUser').mockResolvedValue({ id: 1, login: 'u' })
    jwt.signAsync.mockResolvedValue('token')
    const res = await service.login('u', 'p')
    expect(res).toEqual({ access_token: 'token' })
  })

  it('register кидает Conflict если пользователь существует', async () => {
    users.findByLoginWithPassword.mockResolvedValue({ id: 1 } as any)
    await expect(service.register('u', 'p')).rejects.toBeInstanceOf(ConflictException)
  })

  it('register создаёт пользователя и возвращает access_token', async () => {
    users.findByLoginWithPassword.mockResolvedValue(null as any)
    users.create.mockResolvedValue({ id: 2, login: 'u' } as any)
    jwt.signAsync.mockResolvedValue('token')
    const res = await service.register('u', 'p')
    expect(users.create).toHaveBeenCalledWith({ login: 'u', password: 'p' })
    expect(res).toEqual({ access_token: 'token' })
  })
})
