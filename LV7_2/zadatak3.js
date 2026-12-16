const express = require('express');
const path = require('path');

const app = express();

const katalog = [
  { naziv: 'Derviš i smrt', kategorija: 'Knjige' },
  { naziv: 'Na Drini ćuprija', kategorija: 'Knjige' },
  { naziv: 'Tvrđava', kategorija: 'Knjige' },
  { naziv: 'Prokleta avlija', kategorija: 'Knjige' },
  { naziv: 'Laptop Lenovo', kategorija: 'Elektronika' },
  { naziv: 'Miš Logitech', kategorija: 'Elektronika' },
  { naziv: 'Slušalice Sony', kategorija: 'Elektronika' },
  { naziv: 'Lopta Adidas', kategorija: 'Sport' },
  { naziv: 'Reket Wilson', kategorija: 'Sport' },
  { naziv: 'Patike Nike', kategorija: 'Sport' }
];

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak3', 'index.html'));
});

// Primjer: GET /katalog?naziv=lap&kategorija=Elektronika
app.get('/katalog', function (req, res) {
  let naziv = String(req.query.naziv || '').trim().toLowerCase();
  let kategorija = String(req.query.kategorija || 'Sve');

  let rezultati = [];

  for (let zapis of katalog) {
    // Prazan naziv ne ograničava rezultate, a pretraga ne razlikuje velika i mala slova
    let odgovaraNaziv = naziv === '' || zapis.naziv.toLowerCase().includes(naziv);
    // Opcija "Sve" (ili izostavljen parametar) prikazuje sve kategorije
    let odgovaraKategorija = kategorija === 'Sve' || zapis.kategorija === kategorija;

    if (odgovaraNaziv && odgovaraKategorija) {
      rezultati.push(zapis);
    }
  }

  res.json(rezultati);
});

app.listen(8080);
