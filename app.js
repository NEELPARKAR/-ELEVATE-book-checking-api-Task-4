const express = require('express');

const app = express();

// ---------------------------------------------------------------------------
// In-memory "database" (resets every time the server restarts)
// ---------------------------------------------------------------------------
let books = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas' },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin' },
  { id: 3, title: 'You Don\'t Know JS', author: 'Kyle Simpson' },
];
let nextId = 4;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

// 1. Parse incoming JSON bodies into req.body
app.use(express.json());

// 2. Simple request logger (custom middleware example)
app.use((req, res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl}`);
  }
  next();
});

// 3. Minimal CORS support (lets a browser front-end on another origin call this API)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

// Validates the :id route parameter and attaches the book (and its index) to req
function findBook(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Book id must be a positive integer' });
  }
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Book with id ${id} not found` });
  }
  req.bookIndex = index;
  next();
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Books REST API is running',
    endpoints: [
      'GET    /books',
      'GET    /books/:id',
      'POST   /books',
      'PUT    /books/:id',
      'DELETE /books/:id',
    ],
  });
});

// READ all books
app.get('/books', (req, res) => {
  res.status(200).json(books);
});

// READ one book
app.get('/books/:id', findBook, (req, res) => {
  res.status(200).json(books[req.bookIndex]);
});

// CREATE a book
app.post('/books', (req, res) => {
  const { title, author } = req.body || {};

  if (!isNonEmptyString(title) || !isNonEmptyString(author)) {
    return res
      .status(400)
      .json({ error: 'Both "title" and "author" are required and must be non-empty strings' });
  }

  const newBook = { id: nextId++, title: title.trim(), author: author.trim() };
  books.push(newBook);
  res.status(201).json(newBook);
});

// UPDATE a book (send "title", "author", or both)
app.put('/books/:id', findBook, (req, res) => {
  const { title, author } = req.body || {};

  if (title === undefined && author === undefined) {
    return res.status(400).json({ error: 'Provide "title" and/or "author" to update' });
  }
  if (title !== undefined && !isNonEmptyString(title)) {
    return res.status(400).json({ error: '"title" must be a non-empty string' });
  }
  if (author !== undefined && !isNonEmptyString(author)) {
    return res.status(400).json({ error: '"author" must be a non-empty string' });
  }

  const book = books[req.bookIndex];
  if (title !== undefined) book.title = title.trim();
  if (author !== undefined) book.author = author.trim();

  res.status(200).json(book);
});

// DELETE a book
app.delete('/books/:id', findBook, (req, res) => {
  const [removed] = books.splice(req.bookIndex, 1);
  res.status(200).json({ message: 'Book deleted successfully', book: removed });
});

// ---------------------------------------------------------------------------
// Error handling
// ---------------------------------------------------------------------------

// 404 for any route that did not match above
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Central error handler (4 arguments = error-handling middleware)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Test helper: restore the initial data
app.locals.reset = () => {
  books = [
    { id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas' },
    { id: 2, title: 'Clean Code', author: 'Robert C. Martin' },
    { id: 3, title: 'You Don\'t Know JS', author: 'Kyle Simpson' },
  ];
  nextId = 4;
};

module.exports = app;
