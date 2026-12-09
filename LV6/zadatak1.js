let http = require('http');
let fs = require('fs');

http.createServer(function (req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Allow': 'GET' });
    res.end('Dozvoljena je samo GET metoda.');
    return;
  }

  fs.readFile('imenik.txt', function (err, data) {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Greška pri čitanju datoteke imenik.txt.');
      return;
    }

    let redovi = data.toString('utf-8').split('\n');
    let imenik = [];

    for (let red of redovi) {
      red = red.trim();          // uklanja \r sa kraja reda
      if (red === '') continue;  // preskače prazne redove

      let dijelovi = red.split(',');
      imenik.push({
        ime: dijelovi[0],
        prezime: dijelovi[1],
        adresa: dijelovi[2],
        broj_telefona: dijelovi[3]
      });
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(imenik));
  });
}).listen(8080);
