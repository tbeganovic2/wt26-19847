let http = require('http');
let fs = require('fs');
let url = require('url');

http.createServer(function (req, res) {
  let adresa = new url.URL(req.url, 'http://localhost:8080');

  if (adresa.pathname !== '/sazetak') {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Ruta ne postoji. Koristite GET /sazetak?format=json ili GET /sazetak?format=xml');
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405, { 'Allow': 'GET' });
    res.end('Dozvoljena je samo GET metoda.');
    return;
  }

  // Kada parametar format nedostaje, podrazumijevani format je JSON
  let format = adresa.searchParams.get('format') || 'json';
  format = format.toLowerCase();

  if (format !== 'json' && format !== 'xml') {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Greška: format "' + format + '" nije podržan. Podržani formati su json i xml.');
    return;
  }

  fs.readFile('podaci.csv', function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Greška pri čitanju datoteke podaci.csv.');
      return;
    }

    let redovi = data.toString('utf-8').split('\n');
    let sazetak = { brojZapisa: 0, ukupnoSati: 0, ukupnoLekcija: 0 };

    // Počinje od i = 1 jer je prvi red zaglavlje
    for (let i = 1; i < redovi.length; i++) {
      let red = redovi[i].trim();
      if (red === '') continue;

      let dijelovi = red.split(',');
      sazetak.brojZapisa++;
      sazetak.ukupnoSati += Number(dijelovi[1]);
      sazetak.ukupnoLekcija += Number(dijelovi[2]);
    }

    // Isti objekat sazetak se šalje u oba formata, pa je sadržaj uvijek isti
    if (format === 'json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(sazetak));
    } else {
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<sazetak>\n' +
        '  <brojZapisa>' + sazetak.brojZapisa + '</brojZapisa>\n' +
        '  <ukupnoSati>' + sazetak.ukupnoSati + '</ukupnoSati>\n' +
        '  <ukupnoLekcija>' + sazetak.ukupnoLekcija + '</ukupnoLekcija>\n' +
        '</sazetak>';
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(xml);
    }
  });
}).listen(8080);
