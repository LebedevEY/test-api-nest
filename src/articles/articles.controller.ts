import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, ParseIntPipe, Query } from '@nestjs/common'
import { ArticlesService } from './articles.service'
import { CreateArticleDto } from './dto/create-article.dto'
import { UpdateArticleDto } from './dto/update-article.dto'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CurrentUser } from '../auth/current-user.decorator'
import { Public } from '../common/public.decorator'
import { QueryArticlesDto } from './dto/query-articles.dto'

@ApiTags('articles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @Get()
  @Public()
  findAll(@Query() query: QueryArticlesDto) {
    return this.articles.findAll(query)
  }

  @Get(':id')
  @Public()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.articles.findOne(id)
  }

  @Post()
  create(@Body() dto: CreateArticleDto, @CurrentUser() user: { id: number }) {
    return this.articles.create(dto, user.id)
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateArticleDto) {
    return this.articles.update(id, dto)
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.articles.remove(id)
  }
}
