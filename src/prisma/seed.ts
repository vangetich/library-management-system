import 'dotenv/config';
import { db } from './db.js';

const genreNames = ['Fantasy', 'Mystery', 'Nonfiction'] as const;

const seedBooks = [
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy' },
  { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', genre: 'Fantasy' },
  { title: 'The Name of the Wind', author: 'Patrick Rothfuss', genre: 'Fantasy' },
  { title: 'The Fifth Season', author: 'N.K. Jemisin', genre: 'Fantasy' },
  { title: 'The Hound of the Baskervilles', author: 'Arthur Conan Doyle', genre: 'Mystery' },
  { title: 'The Murder of Roger Ackroyd', author: 'Agatha Christie', genre: 'Mystery' },
  { title: 'The Big Sleep', author: 'Raymond Chandler', genre: 'Mystery' },
  { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', genre: 'Mystery' },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'Nonfiction' },
  { title: 'Educated', author: 'Tara Westover', genre: 'Nonfiction' },
  { title: 'The Immortal Life of Henrietta Lacks', author: 'Rebecca Skloot', genre: 'Nonfiction' },
  { title: 'The Hidden Life of Trees', author: 'Peter Wohlleben', genre: 'Nonfiction' },
] as const;

const seedReviews = [
  { title: 'The Hobbit', rating: 5, comment: 'A great start to the collection.' },
  { title: 'Sapiens', rating: 4, comment: 'A fascinating overview.' },
] as const;

try {
  const result = await db.transaction(async (tx) => {
    const genres = new Map<string, { id: number }>();

    for (const name of genreNames) {
      const genre = await tx.orm.public.Genre.upsert({
        create: { name },
        update: { name },
        conflictOn: { name },
      });
      genres.set(name, genre);
    }

    const reader = await tx.orm.public.User.upsert({
      create: {
        email: 'library.reader@example.com',
        username: 'sample-reader',
        name: 'Sample Reader',
      },
      update: { username: 'sample-reader', name: 'Sample Reader' },
      conflictOn: { email: 'library.reader@example.com' },
    });

    const booksByTitle = new Map<string, { id: number }>();
    for (const book of seedBooks) {
      const genre = genres.get(book.genre);
      if (!genre) throw new Error(`Missing genre ${book.genre}`);

      const existing = await tx.orm.public.Book
        .where({ title: book.title, author: book.author })
        .first();
      const savedBook = existing ?? await tx.orm.public.Book.create({
        title: book.title,
        author: book.author,
        genreId: genre.id,
        userId: reader.id,
      });
      booksByTitle.set(book.title, savedBook);
    }

    for (const review of seedReviews) {
      const book = booksByTitle.get(review.title);
      if (!book) throw new Error(`Missing seeded book ${review.title}`);

      await tx.orm.public.Review.upsert({
        create: {
          bookId: book.id,
          userId: reader.id,
          rating: review.rating,
          comment: review.comment,
        },
        update: { rating: review.rating, comment: review.comment },
        conflictOn: { bookId: book.id, userId: reader.id },
      });
    }

    return {
      genres: genreNames.length,
      books: seedBooks.length,
      reviews: seedReviews.length,
    };
  });

  console.log(
    `Seed complete: ${result.books} books across ${result.genres} genres; ${result.reviews} reviews.`,
  );
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  await db.close();
}
