import { Injectable, NotFoundException, Inject } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Article } from './article.entity'
import { CreateArticleDto } from './dto/create-article.dto'
import { UpdateArticleDto } from './dto/update-article.dto'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import type { Cache } from 'cache-manager'
import { UsersService } from '../users/users.service'

const ARTICLES_LIST_CACHE_KEY = 'articles:list'

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article) private readonly repo: Repository<Article>,
    private readonly users: UsersService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache
  ) {}

  async create(dto: CreateArticleDto, authorId: number): Promise<Article> {
    const author = await this.users.findById(authorId)
    const entity = this.repo.create({ title: dto.title, description: dto.description, author })
    const saved = await this.repo.save(entity)
    await this.cache.del(ARTICLES_LIST_CACHE_KEY)
    return saved
  }

  async findAll(): Promise<Article[]> {
    const cached = await this.cache.get<Article[]>(ARTICLES_LIST_CACHE_KEY)
    if (cached) return cached
    const list = await this.repo.find()
    await this.cache.set(ARTICLES_LIST_CACHE_KEY, list)
    return list
  }

  async findOne(id: number): Promise<Article> {
    const found = await this.repo.findOne({ where: { id } })
    if (!found) throw new NotFoundException('Статья не найдена')
    return found
  }

  async update(id: number, dto: UpdateArticleDto): Promise<Article> {
    const article = await this.findOne(id)
    if (dto.title !== undefined) article.title = dto.title
    if (dto.description !== undefined) article.description = dto.description
    const saved = await this.repo.save(article)
    await this.cache.del(ARTICLES_LIST_CACHE_KEY)
    return saved
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id)
    await this.repo.delete(id)
    await this.cache.del(ARTICLES_LIST_CACHE_KEY)
  }
}
