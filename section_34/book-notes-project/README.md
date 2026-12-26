# Book Notes

A small book journal built with Express, EJS, PostgreSQL, and Axios. It stores books you've finished, your ratings, reading dates, and notes. Book covers are looked up with Open Library's Search API and displayed from the Covers API.

## Requirements

- Node.js and npm
- PostgreSQL

## Set up the database

Start PostgreSQL, create a database named `book_notes`, then run the schema. With Postgres.app, add its command-line tools to `PATH` first (adjust the path if you installed it elsewhere):

```sh
export PATH="$HOME/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
createdb book_notes
psql -d book_notes -f db/schema.sql
```

For Postgres.app's default local role, set `DATABASE_URL` using your macOS username:

```sh
export DATABASE_URL="postgresql://$USER@localhost:5432/book_notes"
```

If your PostgreSQL server uses a different username or password, use its connection string instead.

## Start the app

```sh
npm install
npm start
```

Open [http://localhost:3002](http://localhost:3002). Set `PORT` to use another port.

## Features

- Create, read, update, and delete book entries.
- Sort entries by date read, rating, or title.
- Search Open Library for a cover using the book title and author.
- Save rating, date finished, and personal notes in PostgreSQL.

The app uses Open Library's Search API to find a cover ID, then loads the cover from `covers.openlibrary.org`. A book can still be saved if no cover is found or the API is unavailable.

The database schema and its draw.io diagram are in the `db` folder.
