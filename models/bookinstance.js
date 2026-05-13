

const db = require('../db');
const { DateTime } = require("luxon");

class BookInstance {

    constructor(obj) {
    this.id = obj.id || null;
    this.book_id = obj.book; // Map 'book' from form to 'book_id' for SQL
    this.book = obj.book;    // Keep 'book' so validation/EJS doesn't break
    this.imprint = obj.imprint;
    this.status = obj.status || 'Maintenance';
    this.due_back = obj.due_back || new Date();
}
		
static getUrl(id) {
	return `/catalog/bookinstance/${id}`;
}


static async save(instance) {
    const sql = `
        INSERT INTO book_instances (book_id, imprint, status, due_back) 
        VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
        instance.book_id, 
        instance.imprint, 
        instance.status, 
        instance.due_back
    ]);
    
    // Set the new ID back onto the object so we can redirect to it
    instance.id = result.insertId;
    return result;
}


static async count() {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM book_instances");
    return rows[0].total;
}

static async countAvailable() {
    const [rows] = await db.query("SELECT COUNT(*) AS total FROM book_instances WHERE status = 'Available'");
    return rows[0].total;
}

static formatDueBack(date) {

	return DateTime.fromJSDate(new Date(date)).toLocaleString(DateTime.DATE_MED);
}

// models/bookinstance.js

static async findByBookId(bookId) {
    const sql = `
        SELECT * 
        FROM book_instances 
        WHERE book_id = ?
    `;
    const [rows] = await db.query(sql, [bookId]);
    
    // We map the rows to add the URL so the View can link to each copy
    return rows.map(instance => ({
        ...instance,
        url: `/catalog/bookinstance/${instance.id}`
    }
));
}

static async findById(id) {
    const sql = `
        SELECT 
            bi.*, 
            b.title AS book_title, 
            b.id AS book_id
        FROM book_instances bi
        JOIN books b ON bi.book_id = b.id
        WHERE bi.id = ?
    `;
    const [rows] = await db.query(sql, [id]);
    
    if (rows.length === 0) return null;

    const row = rows[0];
    // Reconstruct the nested object so EJS remains unchanged
    return {
        ...row,
        url: `/catalog/bookinstance/${row.id}`,
        book: {
            id: row.book_id,
            title: row.book_title,
            url: `/catalog/book/${row.book_id}`
        }
    };
}

static async findAll() {
    const sql = `
        SELECT 
            bi.*, 
            b.title AS book_title, 
            b.id AS book_id 
        FROM book_instances bi
        JOIN books b ON bi.book_id = b.id
    `;
    const [rows] = await db.query(sql);
    
    // We map the rows to reconstruct the "nested" look EJS expects
    return rows.map(row => ({
        id: row.id,
        imprint: row.imprint,
        status: row.status,
        due_back: row.due_back,
        url: `/catalog/bookinstance/${row.id}`,
        book: {
            id: row.book_id,
            title: row.book_title,
            url: `/catalog/book/${row.book_id}`
        }
    }));
}

}

	module.exports = BookInstance;