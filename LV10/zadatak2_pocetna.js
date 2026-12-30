// POČETNA (NESIGURNA) IMPLEMENTACIJA - konačna verzija je u zadatak2.js.
// findAll i findByPk bez opcije attributes vraćaju sve kolone (kao SELECT *) i
// server ih sve šalje korisniku. Stranica ne prikazuje kontakt i
// internaNapomena, ali se oni vide u Network tabu ili na adresi /prijave.
const express = require('express');
const path = require('path');
const { Prijava } = require('./baza');
const { pozitivanCijeliBroj, obradaGreske } = require('./pomocne');

const app = express();

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak2', 'index.html'));
});

app.get('/prijave', async function (req, res) {
  res.json(await Prijava.findAll({ order: [['id', 'ASC']] }));
});

app.get('/prijave/:id', async function (req, res) {
  let id = pozitivanCijeliBroj(req.params.id);
  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator prijave nije ispravan.' });
  }

  let prijava = await Prijava.findByPk(id);
  if (prijava === null) {
    return res.status(404).json({ greska: 'Prijava ne postoji.' });
  }
  res.json(prijava);
});

app.use(obradaGreske);

app.listen(8080);
