import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

const seedData = {
  Fantasy: [
    ['The Hobbit', 'J.R.R. Tolkien'],
    ['A Wizard of Earthsea', 'Ursula K. Le Guin'],
    ['The Name of the Wind', 'Patrick Rothfuss'],
    ['The Fifth Season', 'N.K. Jemisin'],
  ],
  Mystery: [
    ['The Hound of the Baskervilles', 'Arthur Conan Doyle'],
    ['The Murder of Roger Ackroyd', 'Agatha Christie'],
    ['The Big Sleep', 'Raymond Chandler'],
    ['The Girl with the Dragon Tattoo', 'Stieg Larsson'],
  ],
  Science: [
    ['A Brief History of Time', 'Stephen Hawking'],
    ['The Selfish Gene', 'Richard Dawkins'],
    ['Cosmos', 'Carl Sagan'],
    ['The Gene', 'Siddhartha Mukherjee'],
  ],
  History: [
    ['Sapiens', 'Yuval Noah Harari'],
    ['The Silk Roads', 'Peter Frankopan'],
    ['The Wright Brothers', 'David McCullough'],
    ['Team of Rivals', 'Doris Kearns Goodwin'],
  ],
} as const;

const reviewSeeds = [
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    genre: 'Fantasy',
    rating: 5,
    comment: 'A wonderful adventure and a great start to the collection.',
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    genre: 'History',
    rating: 4,
    comment: 'An engaging overview of human history.',
  },
] as const;

async function main() {
  let insertedBooks = 0;
  const genreIds = new Map<string, number>();

  for (const [genreName, books] of Object.entries(seedData)) {
    const genre = await prisma.genre.upsert({
      where: { name: genreName },
      update: {},
      create: { name: genreName },
    });
    genreIds.set(genreName, genre.id);

    for (const [title, author] of books) {
      const existing = await prisma.book.findFirst({
        where: { title, author, genreId: genre.id },
      });
      if (!existing) {
        await prisma.book.create({
          data: { title, author, genreId: genre.id },
        });
        insertedBooks++;
      }
    }
  }

  const reader = await prisma.user.upsert({
    where: { email: 'library.reader@example.com' },
    update: { name: 'Sample Reader', role: 'PATRON' },
    create: {
      email: 'library.reader@example.com',
      name: 'Sample Reader',
      role: 'PATRON',
    },
  });

  for (const review of reviewSeeds) {
    const genreId = genreIds.get(review.genre);
    if (genreId === undefined) throw new Error(`Missing genre ${review.genre}`);
    const book = await prisma.book.findFirst({
      where: { title: review.title, author: review.author, genreId },
    });
    if (!book) throw new Error(`Missing seeded book ${review.title}`);

    await prisma.review.upsert({
      where: { bookId_userId: { bookId: book.id, userId: reader.id } },
      update: { rating: review.rating, comment: review.comment },
      create: {
        bookId: book.id,
        userId: reader.id,
        rating: review.rating,
        comment: review.comment,
      },
    });
  }

  console.log(
    `Seed complete: ${Object.keys(seedData).length} genres, 16 books (${insertedBooks} newly inserted), ${reviewSeeds.length} reviews.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
