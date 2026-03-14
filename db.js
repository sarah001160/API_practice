const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'sample.db'));

// console.log(
//   '連線成功，資料表：',
//   db.prepare('SELECT * FROM sqlite_master').all(),
// );

module.exports = db;
