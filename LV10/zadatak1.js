const express = require('express');
const path = require('path');
const { sequelize, Artikal } = require('./baza');
const { pozitivanCijeliBroj, obradaGreske } = require('./pomocne');

const app = express();
app.use(express.json());

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak1', 'index.html'));
});

app.get('/artikli', async function (req, res) {
  res.json(await Artikal.findAll({ order: [['id', 'ASC']] }));
});

// Trenutna količina odabranog artikla
app.get('/artikli/:id', async function (req, res) {
  let id = pozitivanCijeliBroj(req.params.id);
  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator artikla nije ispravan.' });
  }

  let artikal = await Artikal.findByPk(id);
  if (artikal === null) {
    return res.status(404).json({ greska: 'Artikal ne postoji.' });
  }
  res.json(artikal);
});

app.post('/izdaj', async function (req, res) {
  let podaci = req.body || {};
  let id = pozitivanCijeliBroj(podaci.id);
  let kolicina = pozitivanCijeliBroj(podaci.kolicina);

  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator artikla nije ispravan.' });
  }
  if (kolicina === null) {
    return res.status(400).json({ greska: 'Količina mora biti pozitivan cijeli broj.' });
  }

  // Red se zaključava do kraja transakcije (SELECT ... FOR UPDATE), pa drugi
  // zahtjev za isti artikal čeka i vidi već umanjenu količinu. Zato ni pri
  // istovremenim zahtjevima količina ne može postati negativna.
  let odgovor = await sequelize.transaction(async function (t) {
    let artikal = await Artikal.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });

    if (artikal === null) {
      return { status: 404, tijelo: { greska: 'Artikal ne postoji.' } };
    }
    if (artikal.kolicina < kolicina) {
      return {
        status: 409,
        tijelo: { greska: 'Na zalihama nema dovoljno artikla za traženu količinu.' }
      };
    }

    artikal.kolicina -= kolicina;
    await artikal.save({ transaction: t });
    return {
      status: 200,
      tijelo: { poruka: 'Izdato: ' + artikal.naziv + ', količina ' + kolicina + '.' }
    };
  });

  // Odgovor se šalje tek kada je transakcija završena, tj. podaci upisani
  res.status(odgovor.status).json(odgovor.tijelo);
});

app.use(obradaGreske);

app.listen(8080);
