// Zašto skrivanje pomoću CSS-a nije zaštita:
// CSS (npr. display: none) utiče samo na prikaz. Podaci su i dalje poslani u
// preglednik, pa ih korisnik može vidjeti u izvornom kodu, Network tabu ili
// direktnim slanjem zahtjeva na rutu (npr. curl), bez otvaranja stranice.
// Zato se podaci ograničavaju na serveru:
//  1. SQL upit izdvaja samo dozvoljene kolone, pa povjerljivi podaci ni ne
//     napuštaju bazu. Nova povjerljiva kolona neće se slučajno objaviti.
//  2. JSON odgovor se formira samo od javnih polja.
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();

function javniPodaci(red) {
  return { id: red.id, naziv: red.naziv };
}

function greskaBaze(res, err) {
  console.error(err.message);
  res.status(500).json({ greska: 'Greška pri radu s bazom podataka.' });
}

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak2', 'index.html'));
});

app.get('/prijave', function (req, res) {
  db.query('SELECT id, naziv FROM prijave ORDER BY id', function (err, redovi) {
    if (err) return greskaBaze(res, err);
    res.json(redovi.map(javniPodaci));
  });
});

app.get('/prijave/:id', function (req, res) {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ greska: 'Identifikator prijave nije ispravan.' });
  }

  db.query('SELECT id, naziv FROM prijave WHERE id = ?', [req.params.id], function (err, redovi) {
    if (err) return greskaBaze(res, err);
    if (redovi.length === 0) {
      return res.status(404).json({ greska: 'Prijava ne postoji.' });
    }
    res.json(javniPodaci(redovi[0]));
  });
});

app.listen(8080);
