const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();

// Grupisanje i sabiranje se rade ovdje, bez SQL agregacijskih funkcija
function napraviPregled(stavke) {
  let grupe = new Map();
  let ukupnaKolicina = 0;

  for (let stavka of stavke) {
    if (!grupe.has(stavka.kategorija)) {
      grupe.set(stavka.kategorija, { kategorija: stavka.kategorija, brojStavki: 0, kolicina: 0 });
    }
    let grupa = grupe.get(stavka.kategorija);
    grupa.brojStavki++;
    grupa.kolicina += stavka.kolicina;
    ukupnaKolicina += stavka.kolicina;
  }

  return {
    kategorije: Array.from(grupe.values()),
    ukupanBrojStavki: stavke.length,
    ukupnaKolicina: ukupnaKolicina
  };
}

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak3', 'index.html'));
});

app.get('/pregled', function (req, res) {
  db.query('SELECT kategorija, kolicina FROM stavka ORDER BY id', function (err, stavke) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ greska: 'Greška pri čitanju evidencije iz baze podataka.' });
    }

    let pregled = napraviPregled(stavke);
    if (stavke.length === 0) {
      pregled.poruka = 'Evidencija je prazna, nema unesenih stavki.';
    }
    res.json(pregled);
  });
});

app.listen(8080);
