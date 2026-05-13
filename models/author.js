


	const db = require('../db');

	class Author {
	 
	  static getFullName(firstName, familyName) {
		if (firstName && familyName) {
		  return `${familyName}, ${firstName}`;
		}
		return "";
	  }

	  static getUrl(id) {
		return `/catalog/author/${id}`;
	  }

	  static async findAll() {
		const [rows] = await db.query('SELECT * FROM authors ORDER BY family_name ASC ');
		return rows;
	  }

	  static async findById(id) {
	  const [rows] = await db.query('SELECT * FROM authors WHERE id = ?', [id]);
	  return rows[0];
	  }


    static async delete(id) {
		
    const sql = `DELETE FROM authors WHERE id = ?`;
    const [result] = await db.execute(sql, [id]);
    return result;
}

static async count() {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM authors");
    return rows[0].total;
}

	static async create(authorData) {
		  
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
}

	module.exports = Author;