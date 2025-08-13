import { Test } from '@nestjs/testing'
import { JwtStrategy } from './jwt.strategy'
import { ConfigService } from '@nestjs/config'

describe('JwtStrategy', () => {
  it('validate возвращает объект пользователя из payload', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('secret') } }
      ]
    }).compile()

    const strategy = moduleRef.get(JwtStrategy)
    const res = await strategy.validate({ sub: 1, login: 'user' })
    expect(res).toEqual({ id: 1, login: 'user' })
  })
})
