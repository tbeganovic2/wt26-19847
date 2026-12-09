let http = require('http');
let fs = require('fs');
let url = require('url');

function posaljiXml(res, status, xml) {
  res.writeHead(status, { 'Content-Type': 'application/xml; charset=utf-8' });
  res.end('<?xml version="1.0" encoding="UTF-8"?>\n' + xml);
}

http.createServer(function (req, res) {
  if (req.url !== '/provjera') {
    posaljiXml(res, 404, '<greska>Ruta ne postoji. Koristite POST /provjera.</greska>');
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    posaljiXml(res, 405, '<greska>Dozvoljena je samo POST metoda.</greska>');
    return;
  }

  let tijeloZahtjeva = '';
  req.setEncoding('utf8');
  req.on('data', function (data) {
    tijeloZahtjeva += data;
  });

  req.on('end', function () {
    let parametri = new url.URLSearchParams(tijeloZahtjeva);
    let sifra = parametri.get('sifra');
    let kolicina = Number(parametri.get('kolicina'));

    // Number daje NaN za tekst, a 0 za prazno polje, pa ovo odbija i količinu koja nedostaje
    if (!sifra || !Number.isInteger(kolicina) || kolicina <= 0) {
      posaljiXml(res, 400, '<greska>Potrebno je poslati šifru i količinu koja je pozitivan cijeli broj.</greska>');
      return;
    }

    fs.readFile('katalog.csv', function (err, data) {
      if (err) {
        posaljiXml(res, 500, '<greska>Greška pri čitanju kataloga.</greska>');
        return;
      }

      let redovi = data.toString('utf-8').split('\n');
      let artikal = null;

      // Počinje od i = 1 jer je prvi red zaglavlje
      for (let i = 1; i < redovi.length; i++) {
        let dijelovi = redovi[i].trim().split(',');
        if (dijelovi[0] === sifra) {
          artikal = { sifra: dijelovi[0], dostupno: Number(dijelovi[2]) };
        }
      }

      if (artikal === null) {
        posaljiXml(res, 404, '<greska>Nepoznata šifra artikla.</greska>');
        return;
      }

      // Provjera samo poredi količine, zalihe u datoteci se ne mijenjaju
      let mozeSeIzdati = kolicina <= artikal.dostupno;

      posaljiXml(res, 200,
        '<provjera>\n' +
        '  <sifra>' + artikal.sifra + '</sifra>\n' +
        '  <trazeno>' + kolicina + '</trazeno>\n' +
        '  <dostupno>' + artikal.dostupno + '</dostupno>\n' +
        '  <mozeSeIzdati>' + mozeSeIzdati + '</mozeSeIzdati>\n' +
        '</provjera>');
    });
  });
}).listen(8080);
