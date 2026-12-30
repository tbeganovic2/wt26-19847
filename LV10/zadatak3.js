const express = require('express');
const path = require('path');
const { ValidationError } = require('sequelize');
const { sequelize, Oprema } = require('./baza');
const { pozitivanCijeliBroj, obradaGreske } = require('./pomocne');

const app = express();
app.use(express.json());

// Dozvoljene promjene: trenutno stanje -> moguća nova stanja.
// Zabranjeno je naServisu -> zauzeta: oprema se nakon servisa prvo mora
// vratiti među dostupnu, pa se tek onda može zauzeti.
const DOZVOLJENE_PROMJENE = {
  dostupna: ['zauzeta', 'naServisu'],
  zauzeta: ['dostupna', 'naServisu'],
  naServisu: ['dostupna']
};

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, 'zadatak3', 'index.html'));
});

app.get('/oprema', async function (req, res) {
  res.json(await Oprema.findAll({ order: [['id', 'ASC']] }));
});

// Primjer: PUT /oprema/1/stanje s tijelom { "stanje": "zauzeta" }
app.put('/oprema/:id/stanje', async function (req, res) {
  let id = pozitivanCijeliBroj(req.params.id);
  if (id === null) {
    return res.status(400).json({ greska: 'Identifikator opreme nije ispravan.' });
  }
  // null (umjesto undefined) osigurava da validacija odbije izostavljeno stanje
  let novoStanje = req.body?.stanje ?? null;

  // Red je zaključan do kraja transakcije, pa se trenutno stanje ne može
  // promijeniti između provjere i upisa
  let odgovor = await sequelize.transaction(async function (t) {
    let oprema = await Oprema.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
    if (oprema === null) {
      return { status: 404, tijelo: { greska: 'Oprema ne postoji.' } };
    }

    let trenutnoStanje = oprema.stanje;
    oprema.stanje = novoStanje;

    // Validacija isIn iz modela odbija nepoznata stanja
    try {
      await oprema.validate();
    } catch (err) {
      if (!(err instanceof ValidationError)) throw err;
      return {
        status: 400,
        tijelo: { greska: 'Neispravno stanje. Dozvoljena stanja: ' + Object.keys(DOZVOLJENE_PROMJENE).join(', ') + '.' }
      };
    }

    if (novoStanje === trenutnoStanje) {
      return { status: 409, tijelo: { greska: 'Oprema je već u stanju ' + trenutnoStanje + '.' } };
    }
    if (!DOZVOLJENE_PROMJENE[trenutnoStanje].includes(novoStanje)) {
      return {
        status: 409,
        tijelo: { greska: 'Promjena ' + trenutnoStanje + ' -> ' + novoStanje + ' nije dozvoljena.' }
      };
    }

    await oprema.save({ transaction: t });
    return {
      status: 200,
      tijelo: { poruka: 'Stanje promijenjeno: ' + trenutnoStanje + ' -> ' + novoStanje + '.', oprema: oprema }
    };
  });

  res.status(odgovor.status).json(odgovor.tijelo);
});

app.use(obradaGreske);

app.listen(8080);
