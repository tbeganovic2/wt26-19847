// POČETNA (NESIGURNA) IMPLEMENTACIJA - konačna verzija je u zadatak2.js.
// Upit SELECT * vraća sve kolone i server ih sve šalje korisniku. Stranica ne
// prikazuje kontakt i internaNapomena, ali se oni vide u Network tabu ili
// direktnim otvaranjem adrese /prijave.
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak2', 'index.html'));
});

app.get('/prijave', function (req, res) {
  db.query('SELECT * FROM prijave ORDER BY id', function (err, redovi) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ greska: 'Greška pri radu s bazom podataka.' });
    }
    res.json(redovi);
  });
});

app.get('/prijave/:id', function (req, res) {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ greska: 'Identifikator prijave nije ispravan.' });
  }

  db.query('SELECT * FROM prijave WHERE id = ?', [req.params.id], function (err, redovi) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ greska: 'Greška pri radu s bazom podataka.' });
    }
    if (redovi.length === 0) {
      return res.status(404).json({ greska: 'Prijava ne postoji.' });
    }
    res.json(redovi[0]);
  });
});

app.listen(8080);
