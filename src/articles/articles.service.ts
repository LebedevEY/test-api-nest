import { Injectable, NotFoundException, Inject } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Article } from './article.entity'
import { CreateArticleDto } from './dto/create-article.dto'
import { UpdateArticleDto } from './dto/update-article.dto'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import type { Cache } from 'cache-manager'
import { UsersService } from '../users/users.service'
import { QueryArticlesDto } from './dto/query-articles.dto'

const ARTICLES_LIST_CACHE_KEY = 'articles:list'

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article) private readonly repo: Repository<Article>,
    private readonly users: UsersService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache
  ) {}

  private async invalidateArticlesListCache(): Promise<void> {
    const store = (this.cache as unknown as { store: { keys?: (pattern: string) => Promise<string[]>; del: (key: string) => Promise<any> } }).store
    if (store && store.keys) {
      const keys = await store.keys(`${ARTICLES_LIST_CACHE_KEY}:*`)
      for (const key of keys) {
        await store.del(key)
      }
    }
    await this.cache.del(ARTICLES_LIST_CACHE_KEY)
  }

  async create(dto: CreateArticleDto, authorId: number): Promise<Article> {
    const author = await this.users.findById(authorId)
    const entity = this.repo.create({ title: dto.title, description: dto.description, author })
    const saved = await this.repo.save(entity)
    await this.invalidateArticlesListCache()
    return saved
  }

  async findAll(query?: QueryArticlesDto): Promise<{ items: Article[]; total: number; page: number; limit: number }> {
    const q = query || {}
    const page = q.page && q.page > 0 ? q.page : 1
    const limit = q.limit && q.limit > 0 ? q.limit : 10
    const sortBy = q.sortBy || 'createdAt'
    const sortOrder = (q.sortOrder || 'desc').toUpperCase() as 'ASC' | 'DESC'

    const cacheKey = `${ARTICLES_LIST_CACHE_KEY}:${JSON.stringify({
      authorId: q.authorId || null,
      title: q.title || null,
      sortBy,
      sortOrder,
      page,
      limit
    })}`

    const cached = await this.cache.get<{ items: Article[]; total: number; page: number; limit: number }>(cacheKey)
    if (cached) return cached

    const qb = this.repo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.author', 'author')

    if (q.authorId) {
      qb.andWhere('author.id = :authorId', { authorId: q.authorId })
    }

    if (q.title) {
      qb.andWhere('a.title ILIKE :title', { title: `%${q.title}%` })
    }

    if (sortBy === 'author') {
      qb.orderBy('author.login', sortOrder)
    } else if (sortBy === 'title') {
      qb.orderBy('a.title', sortOrder)
    } else {
      qb.orderBy('a.createdAt', sortOrder)
    }

    qb.skip((page - 1) * limit).take(limit)

    const [items, total] = await qb.getManyAndCount()
    const result = { items, total, page, limit }
    await this.cache.set(cacheKey, result)
    return result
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
    await this.invalidateArticlesListCache()
    return saved
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id)
    await this.repo.delete(id)
    await this.invalidateArticlesListCache()
  }
}
