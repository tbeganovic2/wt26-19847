const express = require('express');
const fs = require('fs');

const app = express();

// Omogucava citanje podataka poslanih iz HTML forme
app.use(express.urlencoded({ extended: true }));

app.get('/unos', function (req, res) {
  res.sendFile(__dirname + '/forma.html');
});

app.post('/', function (req, res) {
  let tijelo = req.body;

  let novaLinija = tijelo.ime + ',' +
                   tijelo.prezime + ',' +
                   tijelo.adresa + ',' +
                   tijelo.broj_telefona;

  fs.appendFile('imenik.txt', novaLinija + '\r\n', function (err) {
    if (err) {
      res.status(500).send('Upis nije uspio.');
      return;
    }

    // Nakon upisa se čita cijeli imenik i vraća kao HTML tabela
    fs.readFile('imenik.txt', function (err, data) {
      if (err) {
        res.status(500).send('Čitanje imenika nije uspjelo.');
        return;
      }

      let redovi = data.toString('utf-8').split('\n');
      let tabela = '<table border="1">' +
        '<tr><th>Ime</th><th>Prezime</th><th>Adresa</th><th>Broj telefona</th></tr>';

      for (let red of redovi) {
        red = red.trim();
        if (red === '') continue;

        let dijelovi = red.split(',');
        tabela += '<tr><td>' + dijelovi[0] + '</td><td>' + dijelovi[1] + '</td><td>' +
                  dijelovi[2] + '</td><td>' + dijelovi[3] + '</td></tr>';
      }
      tabela += '</table>';

      res.send('<!DOCTYPE html><html lang="bs"><head><meta charset="UTF-8"><title>Imenik</title></head>' +
               '<body><h1>Imenik</h1>' + tabela +
               '<p><a href="/unos">Novi unos</a></p></body></html>');
    });
  });
});

app.listen(8080);
