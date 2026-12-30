// Zašto skrivanje pomoću CSS-a nije zaštita:
// CSS (npr. display: none) utiče samo na prikaz. Podaci su i dalje poslani u
// preglednik, pa ih korisnik može vidjeti u izvornom kodu, Network tabu ili
// direktnim slanjem zahtjeva na rutu (npr. curl), bez otvaranja stranice.
// Zato se podaci ograničavaju na serveru:
//  1. Opcija attributes izdvaja samo dozvoljene kolone (SELECT id, naziv), pa
//     povjerljivi podaci ni ne napuštaju bazu.
//  2. JSON odgovor se formira samo od javnih polja.
const express = require('express');
const path = require('path');
const { Prijava } = require('./baza');
const { pozitivanCijeliBroj, obradaGreske } = require('./pomocne');

const app = express();

const JAVNA_POLJA = ['id', 'naziv'];

function javniPodaci(prijava) {
  return { id: prijava.id, naziv: prijava.naziv };
}

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak2', 'index.html'));
});

app.get('/prijave', async function (req, res) {
  let prijave = await Prijava.findAll({ attributes: JAVNA_POLJA, order: [['id', 'ASC']] });
  res.json(prijave.map(javniPodaci));
});

app.get('/prijave/:id', async function (req, res) {
  let id = pozitivanCijeliBroj(req.params.id);
  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator prijave nije ispravan.' });
  }

  let prijava = await Prijava.findByPk(id, { attributes: JAVNA_POLJA });
  if (prijava === null) {
    return res.status(404).json({ greska: 'Prijava ne postoji.' });
  }
  res.json(javniPodaci(prijava));
});

app.use(obradaGreske);

app.listen(8080);
