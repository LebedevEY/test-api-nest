import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm'
import * as bcrypt from 'bcrypt'

export class InitSchema1691925600000 implements MigrationInterface {
  name = 'InitSchema1691925600000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'login', type: 'varchar', length: '255', isNullable: false, isUnique: true },
          { name: 'password', type: 'varchar', length: '255', isNullable: false },
          { name: 'created_at', type: 'timestamptz', isNullable: false, default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamptz', isNullable: false, default: 'CURRENT_TIMESTAMP' },
          { name: 'is_deleted', type: 'timestamptz', isNullable: true }
        ]
      }),
      true
    )

    await queryRunner.createTable(
      new Table({
        name: 'articles',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'title', type: 'varchar', length: '255', isNullable: false },
          { name: 'description', type: 'text', isNullable: false },
          { name: 'authorId', type: 'int', isNullable: false },
          { name: 'created_at', type: 'timestamptz', isNullable: false, default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamptz', isNullable: false, default: 'CURRENT_TIMESTAMP' },
          { name: 'is_deleted', type: 'timestamptz', isNullable: true }
        ]
      }),
      true
    )

    await queryRunner.createIndex(
      'articles',
      new TableIndex({ name: 'IDX_articles_title', columnNames: ['title'] })
    )

    await queryRunner.createForeignKey(
      'articles',
      new TableForeignKey({
        columnNames: ['authorId'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE'
      })
    )

    const hashed = await bcrypt.hash('password', 10)
    await queryRunner.manager
      .createQueryBuilder()
      .insert()
      .into('users')
      .values({ login: 'user', password: hashed })
      .orIgnore()
      .execute()
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('articles')
    const fk = table?.foreignKeys.find(f => f.columnNames.includes('authorId'))
    if (fk) await queryRunner.dropForeignKey('articles', fk)

    await queryRunner.dropIndex('articles', 'IDX_articles_title')
    await queryRunner.dropTable('articles')
    await queryRunner.dropTable('users')
  }
}
