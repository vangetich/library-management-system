import { Injectable } from '@nestjs/common';
import { db } from '../prisma/db.js';

@Injectable()
export class BooksService {
  async findAll() {
    const books = await db.orm.public.Book.all();
    return books.map(({ id, title, author, genreId, userId, createdAt }) => ({
      id,
      title,
      author,
      genreId,
      userId,
      createdAt,
    }));
  }
}
