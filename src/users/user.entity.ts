import { Entity, PrimaryGeneratedColumn, Column, OneToMany, Index } from 'typeorm'
import { Article } from '../articles/article.entity'
import {BaseEntity} from "../common/base.entity";

@Entity('users')
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255, unique: true })
  login: string

  @Column({ type: 'varchar', length: 255, select: false })
  password: string

  @OneToMany(() => Article, article => article.author)
  articles: Article[]
}
