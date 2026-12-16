const express = require('express');
const path = require('path');

const app = express();

// Napomena: server namjerno simulira "pravi" backend:
//  - svaki odgovor kasni nasumično 300-2000 ms, pa odgovori za dvije sale
//    stižu različitim redoslijedom i vidi se poruka o učitavanju,
//  - oko 20% zahtjeva vraća grešku 500, da se vidi prikaz greške na stranici,
//  - broj slobodnih mjesta je nasumičan, da se pri osvježavanju vidi promjena.

function posaljiStanjeSale(res, naziv, kapacitet) {
  let kasnjenje = 300 + Math.floor(Math.random() * 1700);

  setTimeout(function () {
    if (Math.random() < 0.2) {
      res.status(500).json({ greska: 'Stanje sale ' + naziv + ' trenutno nije dostupno.' });
      return;
    }

    res.json({
      naziv: naziv,
      slobodnaMjesta: Math.floor(Math.random() * (kapacitet + 1))
    });
  }, kasnjenje);
}

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak2', 'index.html'));
});

app.get('/sala1', function (req, res) {
  posaljiStanjeSale(res, 'Sala 1-01', 120);
});

app.get('/sala2', function (req, res) {
  posaljiStanjeSale(res, 'Sala 0-02', 60);
});

app.listen(8080);
