import {Injectable, NotFoundException, ConflictException, ForbiddenException} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { User } from './user.entity'
import { CreateUserDto } from './dto/create-user.dto'
import * as bcrypt from 'bcrypt'

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  async create(dto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const existing = await this.repo.findOne({ where: { login: dto.login } })
    if (existing) throw new ConflictException('Пользователь уже существует')
    const password = await bcrypt.hash(dto.password, 10)
    const entity = this.repo.create({ login: dto.login, password })
    const saved = await this.repo.save(entity)
    const { password: _, ...rest } = await this.findById(saved.id)
    return rest as Omit<User, 'password'>
  }

  async findById(id: number): Promise<User> {
    const user = await this.repo.findOne({ where: { id } })
    if (!user) throw new NotFoundException('Пользователь не найден')
    return user
  }

  async findByLoginWithPassword(login: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.login = :login', { login })
      .getOne()
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    const users = await this.repo.find()
    return users.map(u => {
      const { password: _, ...rest } = u
      return rest as Omit<User, 'password'>
    })
  }

  async remove(id: number, userId: number): Promise<void> {
    const user = await this.findById(id)
      if (user.id === userId) throw new ForbiddenException({
          "error": "SELF_DELETE_FORBIDDEN",
          "message": "Нельзя удалить собственный профиль"
      })
    await this.repo.delete(id)
  }
}
