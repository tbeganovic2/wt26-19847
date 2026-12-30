const Sequelize = require('sequelize');

// Podrazumijevani XAMPP pristup: korisnik root bez lozinke
const sequelize = new Sequelize('wt_lv10', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci'
  }
});

// Zadatak 1
const Artikal = sequelize.define('artikal', {
  naziv: { type: Sequelize.STRING(100), allowNull: false },
  kolicina: {
    type: Sequelize.INTEGER.UNSIGNED,
    allowNull: false,
    validate: { min: { args: [0], msg: 'Količina ne može biti negativna.' } }
  }
}, { tableName: 'artikli' });

// Zadatak 2
const Prijava = sequelize.define('prijava', {
  naziv: { type: Sequelize.STRING(100), allowNull: false },
  kontakt: { type: Sequelize.STRING(100), allowNull: false },
  internaNapomena: Sequelize.STRING
}, { tableName: 'prijave' });

// Zadatak 3
const STANJA = ['dostupna', 'zauzeta', 'naServisu'];

const Oprema = sequelize.define('oprema', {
  naziv: { type: Sequelize.STRING(100), allowNull: false },
  stanje: {
    type: Sequelize.STRING(20),
    allowNull: false,
    defaultValue: 'dostupna',
    validate: {
      isIn: { args: [STANJA], msg: 'Stanje mora biti: ' + STANJA.join(', ') + '.' }
    }
  }
}, { tableName: 'oprema' });

module.exports = { sequelize, Artikal, Prijava, Oprema };
