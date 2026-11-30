import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { db } from './prisma/db.js';

@Injectable()
export class AppService implements OnModuleDestroy {
  getHello(): string {
    return 'Hello World!';
  }

  async checkDatabase() {
    await db.orm.public.Book.limit(1).all();
    return { database: 'connected' };
  }

  onModuleDestroy() {
    return db.close();
  }
}
