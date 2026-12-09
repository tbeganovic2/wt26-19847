const express = require('express');

const app = express();

const ponude = [
  { id: 1, naziv: 'Vikend na Jahorini', cijena: 180 },
  { id: 2, naziv: 'Ljetovanje u Neumu', cijena: 450 },
  { id: 3, naziv: 'Izlet u Mostar', cijena: 60 },
  { id: 4, naziv: 'Banja Vrućica', cijena: 220 }
];

// Objašnjenje problema:
// U početnoj implementaciji ruta /ponude/:id je bila registrovana prije rute
// /ponude/izvjestaj. Express provjerava rute redom kojim su registrovane i
// koristi prvu koja odgovara putanji. Putanja /ponude/:id odgovara bilo kojoj
// vrijednosti na mjestu :id, pa i riječi "izvjestaj". Zato je zahtjev
// GET /ponude/izvjestaj obradila ruta za pojedinačnu ponudu sa
// req.params.id = "izvjestaj". Ponuda s tim id-em ne postoji, pa je server
// vratio 404, a ruta za izvještaj nikad nije bila pozvana.
//
// Rješenje (implementirano): ruta /ponude/izvjestaj je registrovana PRIJE
// rute /ponude/:id, pa je Express pronađe prvu. Sve ostale putanje,
// npr. /ponude/2, i dalje idu na rutu za pojedinačnu ponudu.
//
// Drugi pristup: promijeniti putanju izvještaja tako da se ne poklapa sa
// /ponude/:id, npr. GET /izvjestaj/ponude. Tada redoslijed ruta nije bitan.

app.get('/ponude/izvjestaj', function (req, res) {
  let ukupnaVrijednost = 0;
  for (let ponuda of ponude) {
    ukupnaVrijednost += ponuda.cijena;
  }

  res.json({
    brojPonuda: ponude.length,
    ukupnaVrijednost: ukupnaVrijednost
  });
});

app.get('/ponude/:id', function (req, res) {
  let id = Number(req.params.id);
  let trazena = null;

  for (let ponuda of ponude) {
    if (ponuda.id === id) {
      trazena = ponuda;
    }
  }

  if (trazena === null) {
    res.status(404).json({ greska: 'Ponuda sa id ' + req.params.id + ' ne postoji.' });
    return;
  }

  res.json(trazena);
});

app.listen(8080);
