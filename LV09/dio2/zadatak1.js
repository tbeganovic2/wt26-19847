const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());

// Vraća pozitivan cijeli broj ili null ako vrijednost nije ispravna.
// Prihvata se broj (5) ili tekst sastavljen samo od cifara ("5").
function pozitivanCijeliBroj(vrijednost) {
  if (typeof vrijednost === 'string' && /^\d+$/.test(vrijednost)) {
    vrijednost = Number(vrijednost);
  }
  return Number.isSafeInteger(vrijednost) && vrijednost > 0 ? vrijednost : null;
}

function greskaBaze(res, err) {
  // Detalji greške idu samo u konzolu servera, a ne korisniku
  console.error(err.message);
  res.status(500).json({ greska: 'Greška pri radu s bazom podataka.' });
}

function nedovoljno(res) {
  res.status(409).json({ greska: 'Na zalihama nema dovoljno artikla za traženu količinu.' });
}

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak1', 'index.html'));
});

app.get('/artikli', function (req, res) {
  db.query('SELECT id, naziv, kolicina FROM artikli ORDER BY id', function (err, redovi) {
    if (err) return greskaBaze(res, err);
    res.json(redovi);
  });
});

// Trenutna količina odabranog artikla
app.get('/artikli/:id', function (req, res) {
  let id = pozitivanCijeliBroj(req.params.id);
  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator artikla nije ispravan.' });
  }

  db.query('SELECT id, naziv, kolicina FROM artikli WHERE id = ?', [id], function (err, redovi) {
    if (err) return greskaBaze(res, err);
    if (redovi.length === 0) {
      return res.status(404).json({ greska: 'Artikal ne postoji.' });
    }
    res.json(redovi[0]);
  });
});

app.post('/izdaj', function (req, res) {
  let podaci = req.body || {};
  let id = pozitivanCijeliBroj(podaci.id);
  let kolicina = pozitivanCijeliBroj(podaci.kolicina);

  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator artikla nije ispravan.' });
  }
  if (kolicina === null) {
    return res.status(400).json({ greska: 'Količina mora biti pozitivan cijeli broj.' });
  }

  db.query('SELECT naziv, kolicina FROM artikli WHERE id = ?', [id], function (err, redovi) {
    if (err) return greskaBaze(res, err);
    if (redovi.length === 0) {
      return res.status(404).json({ greska: 'Artikal ne postoji.' });
    }
    if (redovi[0].kolicina < kolicina) {
      return nedovoljno(res);
    }

    // Između SELECT-a i UPDATE-a drugi zahtjev može izdati isti artikal. Zato
    // se stanje provjerava ponovo u samom UPDATE-u: provjera i umanjenje su
    // jedna naredba, pa količina ne može postati negativna.
    db.query(
      'UPDATE artikli SET kolicina = kolicina - ? WHERE id = ? AND kolicina >= ?',
      [kolicina, id, kolicina],
      function (err, rezultat) {
        if (err) return greskaBaze(res, err);
        if (rezultat.affectedRows === 0) {
          return nedovoljno(res);
        }
        // Potvrda se šalje tek nakon uspješnog upisa u bazu
        res.json({ poruka: 'Izdato: ' + redovi[0].naziv + ', količina ' + kolicina + '.' });
      }
    );
  });
});

// Tijelo zahtjeva koje nije ispravan JSON
app.use(function (err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ greska: 'Tijelo zahtjeva nije ispravan JSON.' });
  }
  next(err);
});

app.listen(8080);
