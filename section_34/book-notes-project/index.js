import axios from "axios";
import express from "express";
import pg from "pg";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3002);
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Set DATABASE_URL before starting the Book Notes app.");
}

const pool = new pg.Pool({ connectionString: databaseUrl });
// Keep ORDER BY clauses on a fixed allowlist instead of using raw query input.
const sortOrders = {
  recent: "read_at DESC, id DESC",
  rating: "rating DESC, read_at DESC, id DESC",
  title: "title ASC, id ASC",
};
const noticeMessages = {
  "cover-unavailable": "Book saved, but Open Library could not be reached to find its cover.",
  "cover-not-found": "Book saved, but Open Library did not find a cover for it.",
};

app.set("view engine", "ejs");
app.set("views", path.join(projectDirectory, "views"));
app.use(express.static(path.join(projectDirectory, "public")));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));

function readBook(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const rating = Number(body.rating);
  const readAt = typeof body.readAt === "string" ? body.readAt : "";
  const book = { title, author, notes, rating, read_at: readAt };

  if (!title || !author || !readAt) {
    return { book, error: "Title, author, and date read are required." };
  }
  if (title.length > 200 || author.length > 160 || notes.length > 10000) {
    return { book, error: "Please keep the title under 200, author under 160, and notes under 10,000 characters." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { book, error: "Choose a rating from 1 to 5." };
  }

  const date = new Date(`${readAt}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(readAt) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== readAt
  ) {
    return { book, error: "Enter a valid date read." };
  }

  return { book, error: null };
}

function renderBookForm(res, { pageTitle, heading, action, book, error }, status = 200) {
  res.status(status).render("book-form", {
    pageTitle,
    heading,
    action,
    book,
    error,
  });
}

function normalizeReadDate(value) {
  if (value instanceof Date) {
    // Keep the calendar date returned by node-postgres without a timezone shift.
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  if (typeof value === "string") return value.slice(0, 10);
  return "";
}

function getNotice(value) {
  if (typeof value !== "string" || !Object.hasOwn(noticeMessages, value)) return null;
  return noticeMessages[value];
}

async function findCoverId(title, author) {
  try {
    // The Search API provides the cover ID used by the Covers API image URL.
    const response = await axios.get("https://openlibrary.org/search.json", {
      params: { title, author, limit: 10, fields: "cover_i" },
      timeout: 10000,
    });
    const docs = Array.isArray(response.data.docs) ? response.data.docs : [];
    const coverId = docs.find((doc) => Number.isSafeInteger(doc.cover_i))?.cover_i;
    return {
      coverId: Number.isSafeInteger(coverId) ? coverId : null,
      unavailable: false,
    };
  } catch (error) {
    console.error("Open Library cover lookup failed:", error.message);
    // Saving the book can continue without a cover; the redirect shows a notice.
    return { coverId: null, unavailable: true };
  }
}

function coverNotice(lookup) {
  if (lookup.unavailable) return "cover-unavailable";
  if (lookup.coverId === null) return "cover-not-found";
  return null;
}

app.get("/", async (req, res) => {
  const requestedSort = typeof req.query.sort === "string" ? req.query.sort : "recent";
  const sort = Object.hasOwn(sortOrders, requestedSort) ? requestedSort : "recent";

  try {
    const result = await pool.query(`SELECT * FROM books ORDER BY ${sortOrders[sort]}`);
    res.render("index", {
      books: result.rows.map((book) => ({
        ...book,
        read_at: normalizeReadDate(book.read_at),
      })),
      sort,
      notice: getNotice(req.query.notice),
      error: null,
    });
  } catch (error) {
    console.error("Could not load books:", error.message);
    res.status(500).render("index", {
      books: [],
      sort,
      notice: null,
      error: "Could not load books. Check your PostgreSQL connection and schema.",
    });
  }
});

app.get("/books/new", (req, res) => {
  renderBookForm(res, {
    pageTitle: "Add a book",
    heading: "Add a book",
    action: "/books",
    book: {
      title: "",
      author: "",
      rating: 5,
      notes: "",
      read_at: new Date().toISOString().slice(0, 10),
      cover_id: null,
    },
    error: null,
  });
});

app.post("/books", async (req, res) => {
  const { book, error } = readBook(req.body);
  if (error) {
    renderBookForm(
      res,
      { pageTitle: "Add a book", heading: "Add a book", action: "/books", book, error },
      400,
    );
    return;
  }

  const cover = await findCoverId(book.title, book.author);
  try {
    await pool.query(
      "INSERT INTO books (title, author, rating, notes, read_at, cover_id) VALUES ($1, $2, $3, $4, $5, $6)",
      [book.title, book.author, book.rating, book.notes, book.read_at, cover.coverId],
    );
  } catch (databaseError) {
    console.error("Could not save book:", databaseError.message);
    renderBookForm(
      res,
      {
        pageTitle: "Add a book",
        heading: "Add a book",
        action: "/books",
        book,
        error: "Could not save the book. Check your PostgreSQL connection and schema.",
      },
      500,
    );
    return;
  }

  const notice = coverNotice(cover);
  res.redirect(303, notice ? `/?notice=${notice}` : "/");
});

app.get("/books/:id/edit", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(404).send("Book not found.");
    return;
  }

  try {
    const result = await pool.query("SELECT * FROM books WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      res.status(404).send("Book not found.");
      return;
    }

    renderBookForm(res, {
      pageTitle: "Edit book",
      heading: "Edit book",
      action: `/books/${id}`,
      book: {
        ...result.rows[0],
        read_at: normalizeReadDate(result.rows[0].read_at),
      },
      error: null,
    });
  } catch (error) {
    console.error("Could not load book for editing:", error.message);
    res.status(500).send("Could not load this book. Check the server log for details.");
  }
});

app.post("/books/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(404).send("Book not found.");
    return;
  }

  let existingBook;
  try {
    const result = await pool.query("SELECT * FROM books WHERE id = $1", [id]);
    existingBook = result.rows[0];
  } catch (error) {
    console.error("Could not load book for updating:", error.message);
    res.status(500).send("Could not update this book. Check the server log for details.");
    return;
  }

  if (!existingBook) {
    res.status(404).send("Book not found.");
    return;
  }

  const { book, error } = readBook(req.body);
  if (error) {
    renderBookForm(
      res,
      {
        pageTitle: "Edit book",
        heading: "Edit book",
        action: `/books/${id}`,
        book: { ...existingBook, ...book },
        error,
      },
      400,
    );
    return;
  }

  const cover = await findCoverId(book.title, book.author);
  const coverId = cover.unavailable ? existingBook.cover_id : cover.coverId;
  try {
    await pool.query(
      "UPDATE books SET title = $1, author = $2, rating = $3, notes = $4, read_at = $5, cover_id = $6 WHERE id = $7",
      [book.title, book.author, book.rating, book.notes, book.read_at, coverId, id],
    );
  } catch (databaseError) {
    console.error("Could not update book:", databaseError.message);
    renderBookForm(
      res,
      {
        pageTitle: "Edit book",
        heading: "Edit book",
        action: `/books/${id}`,
        book: { ...existingBook, ...book },
        error: "Could not update the book. Check your PostgreSQL connection and schema.",
      },
      500,
    );
    return;
  }

  const notice = coverNotice(cover);
  res.redirect(303, notice ? `/?notice=${notice}` : "/");
});

app.post("/books/:id/delete", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(404).send("Book not found.");
    return;
  }

  try {
    const result = await pool.query("DELETE FROM books WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      res.status(404).send("Book not found.");
      return;
    }
    res.redirect(303, "/");
  } catch (error) {
    console.error("Could not delete book:", error.message);
    res.status(500).send("Could not delete this book. Check the server log for details.");
  }
});

app.listen(port, () => {
  console.log(`Book Notes is running on http://localhost:${port}`);
});
