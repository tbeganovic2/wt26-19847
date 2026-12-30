const mysql = require('mysql');

// Podrazumijevani XAMPP pristup: korisnik root bez lozinke
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'wt_lv09',
  charset: 'utf8mb4'
});

module.exports = pool;
