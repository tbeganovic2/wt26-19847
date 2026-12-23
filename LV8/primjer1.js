const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'neka tajna sifra',
    resave: true,
    saveUninitialized: true
}));
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// Pokreće novu igru: broj, pokušaji, poruka i stanje igre čuvaju se u sesiji
function novaIgra(req) {
    req.session.broj = Math.floor(Math.random() * 100) + 1;
    req.session.broj_pokusaja = 10;
    req.session.poruka = 'Pogodite broj!';
    req.session.zavrsena = false;
}

// GET / samo prikazuje stanje iz sesije; novu igru pravi samo ako igre još nema
app.get('/', function(req, res) {
    if (req.session.broj_pokusaja == null) {
        novaIgra(req);
    }

    res.render('pogodiBroj', {
        pokusaj: {
            broj_pokusaja: req.session.broj_pokusaja,
            poruka: req.session.poruka,
            zavrsena: req.session.zavrsena
        }
    });
});

// Nova igra na zahtjev (link "Nova igra")
app.get('/nova', function(req, res) {
    novaIgra(req);
    res.redirect('/');
});

app.post('/', function(req, res) {
    let broj, broj_pokusaja, poruka;

    if (req.session.broj_pokusaja == null) {
        return res.status(409).send(
            'Prvo pokrenite novu igru.'
        );
    }

    // Igra je završena: stanje se ne mijenja
    if (req.session.zavrsena) {
        return res.redirect('/');
    }

    broj = req.session.broj;
    broj_pokusaja = req.session.broj_pokusaja;

    const unos = String(req.body.pokusaj ?? '').trim();
    const pokusaj = Number(unos);

    if (unos === '' || !Number.isInteger(pokusaj) ||
        pokusaj < 1 || pokusaj > 100) {
        return res.status(400).send(
            'Unesite cijeli broj od 1 do 100.'
        );
    }

    broj_pokusaja--;
    req.session.broj_pokusaja = broj_pokusaja;

    let zavrsena = false;

    if (pokusaj === broj) {
        poruka = "Pogodak!";
        zavrsena = true;
    } else if (broj_pokusaja === 0) {
        poruka = "Game over!";
        zavrsena = true;
    } else if (pokusaj > broj) {
        poruka = "Broj je manji!";
    } else {
        poruka = "Broj je veći!";
    }

    req.session.poruka = poruka;
    req.session.zavrsena = zavrsena;

    if (zavrsena) {
        delete req.session.broj;
    }

    // Post/Redirect/Get: osvježavanje stranice ponavlja GET, a ne POST
    return res.redirect('/');
});

app.listen(3000);
