import { CreateDateColumn, DeleteDateColumn, UpdateDateColumn } from 'typeorm';

export abstract class BaseEntity {
    @CreateDateColumn({ name: 'created_at', type: 'timestamptz', precision: 3 })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', precision: 3 })
    updatedAt: Date;

    @DeleteDateColumn({
        name: 'is_deleted',
        type: 'timestamptz',
        precision: 3,
        nullable: true,
    })
    isDeleted: Date | null;
}
