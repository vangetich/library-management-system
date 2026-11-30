#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/9051359e9ebc6a1f7b0d8f1cac959bbe87bb677fe52aaa56d9cceaa3f0b7af72/contract';
import endContract from '../../snapshots/9051359e9ebc6a1f7b0d8f1cac959bbe87bb677fe52aaa56d9cceaa3f0b7af72/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f7dc97ac2ea37b77dcc5c952c29415a4cf1540e2995fe845231a3e7b6551f2e4/contract';
import startContract from '../../snapshots/f7dc97ac2ea37b77dcc5c952c29415a4cf1540e2995fe845231a3e7b6551f2e4/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Review',
        columns: [
          col('bookId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('comment', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('rating', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Review',
        constraint: 'Review_bookId_userId_key',
        columns: ['bookId', 'userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Review',
        index: 'Review_bookId_idx_3eec38a3',
        columns: ['bookId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Review',
        index: 'Review_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Review',
        foreignKey: {
          name: 'Review_bookId_fkey',
          columns: ['bookId'],
          references: { schema: 'public', table: 'Book', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Review',
        foreignKey: {
          name: 'Review_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
