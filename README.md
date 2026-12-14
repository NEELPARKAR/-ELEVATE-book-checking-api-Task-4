# Books REST API (Node.js + Express)

Task 3 of the Web Development Internship: a simple REST API that performs CRUD operations on a list of books. Data is stored **in memory** (a JavaScript array), so no database is needed. It resets whenever the server restarts.

## Tech stack
- Node.js
- Express.js
- Postman (for manual testing)

## Setup

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
npm start
```

The server runs at **http://localhost:3000**.
For auto-restart while developing: `npm run dev`. To run the automated tests: `npm test` (needs Node 18+).

## Book object

```json
{ "id": 1, "title": "Clean Code", "author": "Robert C. Martin" }
```

## Endpoints

| Method | URL            | Description                             | Success | Errors   |
|--------|----------------|-----------------------------------------|---------|----------|
| GET    | `/books`       | Get all books                           | 200     |          |
| GET    | `/books/:id`   | Get a single book                       | 200     | 400, 404 |
| POST   | `/books`       | Add a new book (`title`, `author`)      | 201     | 400      |
| PUT    | `/books/:id`   | Update a book (`title` and/or `author`) | 200     | 400, 404 |
| DELETE | `/books/:id`   | Delete a book                           | 200     | 400, 404 |

### Examples

**Add a book**: `POST /books`
```json
{ "title": "Eloquent JavaScript", "author": "Marijn Haverbeke" }
```
Response `201 Created`:
```json
{ "id": 4, "title": "Eloquent JavaScript", "author": "Marijn Haverbeke" }
```

**Update a book**: `PUT /books/2`
```json
{ "title": "Clean Code (2nd Edition)" }
```

**Delete a book**: `DELETE /books/1`
```json
{ "message": "Book deleted successfully", "book": { "id": 1, "title": "...", "author": "..." } }
```

Errors are returned as JSON, e.g. `{ "error": "Book with id 99 not found" }`.

## Status codes used
- `200 OK`: successful read, update, delete
- `201 Created`: book created
- `400 Bad Request`: missing/invalid fields, invalid id, malformed JSON
- `404 Not Found`: book or route does not exist
- `500 Internal Server Error`: unexpected server error

## Concepts demonstrated
- **REST & HTTP methods**: GET, POST, PUT, DELETE mapped to CRUD
- **Express routing**: route parameters (`/books/:id`)
- **Middleware**: `express.json()` for JSON parsing, a request logger, CORS headers, an id-validation middleware, a 404 handler and a centralized error handler
- **Input validation** and proper status codes

## Testing with Postman
Import `books-api.postman_collection.json` into Postman (Import, then select the file), start the server, and send the requests. Add your own screenshots to a `screenshots/` folder.

## Project structure
```
├── app.js                               # Express app: routes + middleware
├── server.js                            # Starts the server on port 3000
├── test/api.test.js                     # Automated tests (node:test)
├── books-api.postman_collection.json    # Postman collection
├── package.json
└── README.md
```
