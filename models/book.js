
const db = require('../db');

class Book {
constructor(obj) {
    this.id = obj.id || null;
    this.title = obj.title;
    this.author_id = obj.author; // Note: using author_id to match SQL column
    this.author = obj.author; // This ensures the EJS view doesn't break
    this.summary = obj.summary;
    this.isbn = obj.isbn;
    this.genre = obj.genre || [] // Ensures it's always an array, even if empty;
  }

    
    static getUrl(id) {
        return `/catalog/book/${id}`;
    }

  static async findAll() {
    const sql = `
        SELECT 
    books.id, 
    books.title, 
    authors.id AS author_id,
    CONCAT(authors.first_name, ' ', authors.family_name) AS author_name 
FROM books 
LEFT JOIN authors ON books.author_id = authors.id 
ORDER BY books.title ASC
    `;
    const [rows] = await db.query(sql);
    return rows;
}


static async findAllGetCreat() {
    // We select id (for the value) and title (for the label)
    const sql = "SELECT id, title FROM books ORDER BY title ASC";
    const [rows] = await db.query(sql);
    return rows;
}

static async findById(id) {
const [rows] = await db.query('SELECT * FROM books WHERE id = ?', [id]);
   return rows[0] || null;
}

static async findBookGenreById(id) {
// Query 1: Get Book and Author info
        
const bookSql = `
    SELECT books.*, authors.first_name, authors.family_name 
    FROM books 
    LEFT JOIN authors ON books.author_id = authors.id 
    WHERE books.id = ?`;
        
// Query 2: Get the Genres for this book via the junction table

const genreSql = `
    SELECT genres.name, genres.id 
    FROM genres 
    LEFT JOIN book_genres ON genres.id = book_genres.genre_id 
    WHERE book_genres.book_id = ?`;

const [[bookRows], [genreRows]] = await Promise.all([
      db.query(bookSql, [id]),
      db.query(genreSql, [id])
]);

    if (bookRows.length === 0) return null;

const book = bookRows[0];
      book.genres = genreRows; // Attach genres to the book object
      return book;

    }

   static async findByGenreId(genreId) {
    const sql = `
        SELECT b.id, b.title, b.summary 
        FROM books b
        JOIN book_genres bg ON b.id = bg.book_id
        WHERE bg.genre_id = ?
    `;
    const [rows] = await db.query(sql, [genreId]);
    
    // Add the URL so the EJS links work
    return rows.map(row => ({
        ...row,
        url: `/catalog/book/${row.id}`
    }));
} 


    static async findByAuthorId(id) {
        const [rows] = await db.query('SELECT * FROM books WHERE author_id = ?', [id]);
        return rows[0];
    }

   static async count() {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM books");
    return rows[0].total;
}

   // static async findByAuthorId(authorId) {
    //const sql = `
   //     SELECT id, title, summary 
      //  FROM books 
      //  WHERE author_id = ?
    //`;
    //const [rows] = await db.query(sql, [authorId]);
   // return rows;
//}

static async create(data) {
    const { title, author_id, summary, isbn, genre } = data;
    
    // Step 1: Insert the book info
    const sql = 'INSERT INTO books (title, author_id, summary, isbn) VALUES (?, ?, ?, ?)';
    const [result] = await db.execute(sql, [title, author_id, summary, isbn]);
    const newBookId = result.insertId;

    // Step 2: Handle the Genres (Junction Table)
    // 'genre' is the array of IDs we ensured in the controller middleware

    if (genre && genre.length > 0) {
    const genreSql = 'INSERT INTO book_genres (book_id, genre_id) VALUES (?, ?)';
     // We use Promise.all to run all genre inserts at once
     await Promise.all(
    genre.map(genreId => db.execute(genreSql, [newBookId, genreId]))      
);
}
return newBookId;
}

static async deleteById(id) {
    // 1. Delete the links in the junction table first
    const sqlGenre = 'DELETE FROM book_genres WHERE book_id = ?';
    await db.execute(sqlGenre, [id]);

    // 2. Now delete the book itself
    const sqlBook = 'DELETE FROM books WHERE id = ?';
    await db.execute(sqlBook, [id]);
}

static async updateById(id, bookData) {

    // 1. Update the main 'books' table
    const sqlBook = `
        UPDATE books 
        SET title = ?, author_id = ?, summary = ?, isbn = ? 
        WHERE id = ?`;
    await db.execute(sqlBook, [
        bookData.title, 
        bookData.author_id, 
        bookData.summary, 
        bookData.isbn, 
        id
    ]);

    // 2. Update Genres (The "Nuke and Pave" method)
    // First, delete all existing genre links for this book

    await db.execute("DELETE FROM book_genres WHERE book_id = ?", [id]);

    // Then, insert the new genre links from the form
    if (bookData.genre && bookData.genre.length > 0) {
    const genreSql = "INSERT INTO book_genres (book_id, genre_id) VALUES (?, ?)";
        for (const genreId of bookData.genre) {
            await db.execute(genreSql, [id, genreId]);
        }
    }
}
  } 

  module.exports = Book;
