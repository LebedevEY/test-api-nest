import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Article } from './article.entity'
import { ArticlesService } from './articles.service'
import { ArticlesController } from './articles.controller'
import { UsersModule } from '../users/users.module'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@Module({
  imports: [TypeOrmModule.forFeature([Article]), UsersModule],
  providers: [ArticlesService, JwtAuthGuard],
  controllers: [ArticlesController]
})
export class ArticlesModule {}
