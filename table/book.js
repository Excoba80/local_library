	


 
 class CreateBookTable {
  static sql() {
    return `
      CREATE TABLE IF NOT EXISTS books (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author_id INT NOT NULL,
        summary TEXT NOT NULL,
        isbn VARCHAR(100) NOT NULL,
        CONSTRAINT fk_author 
          FOREIGN KEY (author_id) 
          REFERENCES authors(id) 
          ON DELETE CASCADE -- If the author is deleted, their books are deleted too
      );
    `;
  }

  static junctionSql() {
    return `
      CREATE TABLE IF NOT EXISTS book_genres (
        book_id INT NOT NULL,
        genre_id INT NOT NULL,
        PRIMARY KEY (book_id, genre_id),
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
        FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
      );
    `;
  }
}

module.exports = CreateBookTable;