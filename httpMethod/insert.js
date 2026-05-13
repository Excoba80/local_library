
 const db = require("../db");
 const getBookData = require('./bookData'); 
 const getBookinstanceData = require('./bookinstanceData');
  
  
  class insert{
	
  static async genres(genreData) {
  console.log("Adding Genre...");
   
  const genrePromises = genreData.map(async (genre) => {
  const [result] = await db.execute(
      
   "INSERT INTO genres (name) VALUES (?)",
   [genre] );
    
    return { genre, id: result.insertId };
  }
  
  );

  const GenreResult = await Promise.all(genrePromises);
  console.log(`Successfully added ${GenreResult.length}.`);
  return GenreResult; 
  
  }

	
    static async authors(authorData) {
    
  console.log("Adding authors...");

   const authorPromises = authorData.map(async (author) => {
   const [result] = await db.execute(
      
   "INSERT INTO authors (first_name, family_name, date_of_birth, date_of_death) VALUES (?, ?, ?, ?)",
   [author.first, author.family, author.birth, author.death]
   );
    
    // Store the ID in a global or local object so books can reference them later
    return { ...author, id: result.insertId };
  }
  
  );

  
  const results = await Promise.all(authorPromises);
  console.log(`Successfully added ${results.length} authors.`);
  return results;  
  }
  
  
 
   static async books(authors, genres) {
   console.log("Adding Books...");

   const bookData = getBookData(authors, genres);
   
  const bookPromises = bookData.map(async (b) => {
    
  const {title, summary, isbn, author_id,genre_ids} = b;
  const [bookResult] = await db.execute(
  
   "INSERT INTO books (title, summary, isbn, author_id) VALUES (?, ?, ?, ?)",
   [title, summary, isbn, author_id]
   );
    
    const newBookId = bookResult.insertId;

    if (genre_ids && genre_ids.length > 0) {
    const genrePromises = genre_ids.map(genreId => {
    return db.execute(
    "INSERT INTO book_genres (book_id, genre_id) VALUES (?, ?)",
   [newBookId, genreId]
        );
      
   });
	  
   await Promise.all(genrePromises);
   
   }

  return { title, id: newBookId };
  
  });

  const results = await Promise.all(bookPromises);
  console.log(`Added ${results.length} books with their genre links.`);
  return results;
  
 }
  
   static async  bookInstance(books) {
   
   const  data = getBookinstanceData (books);

   const instancePromises = data.map(async (binstance) => {

   const  {book, imprint, due_back, status} = binstance;

   const statusValue = status || 'Maintenance';
   const dateValue = due_back || new Date(); 

   const sql = `
    INSERT INTO book_instances (book_id, imprint, due_back, status) 
    VALUES (?, ?, ?, ?)
  `;

  try {
  
    const [result] = await db.execute(sql, [book.id, imprint, dateValue, statusValue]);
    console.log(`Added instance for: ${book.title}`);
    return result.insertId;
  } catch (err) {
    console.error("Error creating book instance:", err.message);
    throw err;
  }
})

}
  
}
  
  
 module.exports = insert;