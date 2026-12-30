// Kreira bazu wt_lv10, tabele i testne podatke. Pokreće se jednom prije
// zadataka (node pripremi.js), a ponovno pokretanje vraća početno stanje.
const mysql = require('mysql2/promise');
const { sequelize, Artikal, Prijava, Oprema } = require('./baza');

async function pripremi() {
  // Sequelize kreira tabele, ali ne i samu bazu
  let konekcija = await mysql.createConnection({ host: 'localhost', user: 'root', password: '' });
  await konekcija.query(
    'CREATE DATABASE IF NOT EXISTS wt_lv10 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
  );
  await konekcija.end();

  // force: true prvo briše postojeće tabele
  await sequelize.sync({ force: true });

  await Artikal.bulkCreate([
    { naziv: 'Sveska A4', kolicina: 25 },
    { naziv: 'Hemijska olovka', kolicina: 100 },
    { naziv: 'Kalkulator', kolicina: 5 },
    { naziv: 'USB kabl', kolicina: 0 },
    { naziv: 'Bežični miš', kolicina: 12 }
  ], { validate: true });

  await Prijava.bulkCreate([
    { naziv: 'Neispravna rasvjeta u hodniku', kontakt: 'prijava1@example.com', internaNapomena: 'Čeka se ponuda izvođača' },
    { naziv: 'Pokvaren projektor u sali', kontakt: 'prijava2@example.com', internaNapomena: 'Garancija je istekla' },
    { naziv: 'Spor internet u biblioteci', kontakt: 'prijava3@example.com', internaNapomena: 'Provjeriti pristupnu tačku' },
    { naziv: 'Oštećena stolica', kontakt: 'prijava4@example.com', internaNapomena: null }
  ], { validate: true });

  await Oprema.bulkCreate([
    { naziv: 'Projektor Epson', stanje: 'dostupna' },
    { naziv: 'Laptop Lenovo', stanje: 'zauzeta' },
    { naziv: 'Osciloskop', stanje: 'naServisu' },
    { naziv: 'Kamera Canon', stanje: 'dostupna' },
    { naziv: '3D printer', stanje: 'zauzeta' }
  ], { validate: true });
}

pripremi()
  .then(function () {
    console.log('Baza wt_lv10 je spremna.');
  })
  .catch(function (err) {
    console.error('Greška pri pripremi baze:', err.message);
    process.exitCode = 1;
  })
  .finally(function () {
    return sequelize.close();
  });
