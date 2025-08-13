import 'dotenv/config'
import { DataSource } from 'typeorm'
import { User } from './src/users/user.entity'
import { Article } from './src/articles/article.entity'

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +process.env.DB_PORT || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'test-api-nest_db',
  entities: [User, Article],
  migrations: ['src/migrations/*.ts'],
  synchronize: false
})
