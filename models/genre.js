

  const db = require('../db');

  class Genre {
    
    static getUrl(id) {
        return `/catalog/genre/${id}`;
    }

static async findAll() {
    // We select id and name, and sort alphabetically by name
    const sql = "SELECT * FROM genres ORDER BY name ASC";
    const [rows] = await db.query(sql);

    // Map the results to add the URL property for the EJS view
    return rows.map(row => ({
        ...row,
        url: `/catalog/genre/${row.id}`
    }));
}


static async findById(id) {
    const [rows] = await db.query('SELECT * FROM genres WHERE id = ?', [id]);
    if (!rows[0]) return null;
        
    return {
    ...rows[0],
     url: this.getUrl(rows[0].id)
    };

}

static async findByName(name) {
    const sql = "SELECT * FROM genres WHERE name = ?";
    const [rows] = await db.query(sql, [name]);
    return rows.length > 0 ? rows[0] : null;
}
// testing auto save
static async save(genreInstance) {
    const sql = "INSERT INTO genres (name) VALUES (?)";
    const [result] = await db.execute(sql, [genreInstance.name]);
    // result.insertId is the auto-incremented ID from MySQL
    return result.insertId;
}

static async count() {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM genres");
    return rows[0].total;
}

static async create(name) {
    if (!name || name.length < 3) {
    throw new Error("Genre name must be at least 3 characters long.");

}

    const [result] = await db.execute('INSERT INTO genres (name) VALUES (?)', [name]);
    return result.insertId;

}
}

  module.exports = Genre;
