const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

const KATEGORIJE = ['Sport', 'Kultura', 'Edukacija', 'Volontiranje', 'Zabava'];

app.use(express.json());
app.use(session({
  secret: 'neka tajna sifra',
  resave: true,
  saveUninitialized: true
}));
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'zadatak3', 'public')));

// Stranica sa formom (Pug)
app.get('/', function (req, res) {
  res.render('nacrt', { kategorije: KATEGORIJE });
});

// Vraća nacrt iz trenutne korisničke sesije
app.get('/nacrt', function (req, res) {
  if (!req.session.nacrt) {
    return res.json({ postoji: false, poruka: 'Nema sačuvanog nacrta' });
  }
  res.json({ postoji: true, nacrt: req.session.nacrt });
});

// Čuva nacrt u sesiju
app.post('/nacrt', function (req, res) {
  const body = req.body || {};
  const naslov = typeof body.naslov === 'string' ? body.naslov.trim() : '';
  const opis = typeof body.opis === 'string' ? body.opis.trim() : '';
  const kategorija = body.kategorija;

  if (!KATEGORIJE.includes(kategorija)) {
    return res.status(400).json({ greska: 'Neispravna kategorija aktivnosti' });
  }
  if (naslov === '') {
    return res.status(400).json({ greska: 'Naslov ne smije biti prazan' });
  }

  req.session.nacrt = { naslov: naslov, opis: opis, kategorija: kategorija };
  res.json({ poruka: 'Nacrt je uspješno sačuvan', nacrt: req.session.nacrt });
});

// Briše samo nacrt iz sesije trenutnog korisnika
app.delete('/nacrt', function (req, res) {
  delete req.session.nacrt;
  res.json({ poruka: 'Nacrt je obrisan' });
});

app.listen(8080);
