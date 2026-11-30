# Library Management System

A NestJS library catalog API using PostgreSQL and Prisma.

## Setup

1. Install dependencies with `npm install`.
2. Copy `api/.env.example` to `.env` and replace the placeholder `DATABASE_URL` with your PostgreSQL connection string. Keep `.env` private.
3. Generate the Prisma Client and create the database tables:

   ```bash
   npx prisma7 generate
   npx prisma7 migrate dev
   npx prisma7 db seed
   ```

4. Start the API with `npm run start:dev`.

## Schema Decisions

`Book` stores a `genreId` foreign key and relates to `Genre` with `@relation`. A genre is shared data, so storing its name once avoids inconsistent spelling and duplicated values across books. The foreign key also ensures every book points to an existing genre and makes it straightforward to find all books in a genre.

`User.role` uses a `Role` enum (`PATRON` or `LIBRARIAN`) so only supported roles can be stored.

`Review` relates a `Book` to a `User` through `bookId` and `userId`. The schema makes that pair unique so a user can leave one review per book; `rating` stores the score and `comment` is optional.

One thing that felt different from a document database was modeling shared data as separate related records. In Prisma, the foreign keys and relations are explicit in the schema, while a document database often keeps related data embedded in a document.
