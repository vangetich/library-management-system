# Library Management System

NestJS library catalog API with PostgreSQL and Prisma.

## Schema Decisions

`Book` references `Genre` through `genreId` and `@relation`. Keeping each genre as one row avoids repeated or inconsistent genre names and lets the database enforce valid references.

`User.role` uses the `Role` enum (`PATRON` or `LIBRARIAN`). The optional `Review` model relates a book to a user through `bookId` and `userId`; the pair is unique so a user can review a book once.

One difference from a document database is that Prisma makes these relationships explicit with foreign keys and relation fields, rather than embedding related genre or user data inside each book.
