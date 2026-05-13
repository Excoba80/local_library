const db = require('./db');

async function test() {
  try {
    const [rows] = await db.query('SELECT 1');
    console.log('Connected:', rows);
  } catch (err) {
    console.error('FULL ERROR:');
    console.error(err);        // print entire error
    console.error(err.message); // print message
  }
}

test();