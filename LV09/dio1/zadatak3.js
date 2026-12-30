// Cijeli unos mora biti vrijeme: ^ i $ odbijaju dodatne znakove
const REGEX_VRIJEME = /^([01]\d|2[0-3]):[0-5]\d$/;

// Oznaka u tekstu mora biti odvojena razmacima ili na početku/kraju teksta:
// (?<!\S) - ispred nema znaka koji nije razmak
// (?!\S)  - iza nema znaka koji nije razmak
// Ove provjere ne "troše" razmak, pa se pronalaze i oznake "08:00 09:00".
const REGEX_VREMENA_U_TEKSTU = /(?<!\S)([01]\d|2[0-3]):[0-5]\d(?!\S)/g;

function ispravnoVrijeme(unos) {
  return REGEX_VRIJEME.test(unos);
}

function pronadjiVremena(tekst) {
  return tekst.match(REGEX_VREMENA_U_TEKSTU) || [];
}

window.onload = function () {
  document.getElementById('formaPocetak').addEventListener('submit', function (event) {
    event.preventDefault();
    let ispravno = ispravnoVrijeme(document.getElementById('pocetak').value);
    let poruka = document.getElementById('porukaPocetak');
    poruka.textContent = ispravno
      ? 'Vrijeme je ispravno.'
      : 'Neispravno vrijeme. Unesite HH:MM od 00:00 do 23:59.';
    poruka.className = ispravno ? 'uspjeh' : 'greska';
  });

  document.getElementById('formaRecenica').addEventListener('submit', function (event) {
    event.preventDefault();
    let vremena = pronadjiVremena(document.getElementById('recenica').value);
    let lista = document.getElementById('oznake');

    document.getElementById('porukaRecenica').textContent =
      vremena.length === 0 ? 'Nema ispravnih vremenskih oznaka.' : 'Ukupno: ' + vremena.length;

    lista.innerHTML = '';
    for (let vrijeme of vremena) {
      let li = document.createElement('li');
      li.textContent = vrijeme;
      lista.appendChild(li);
    }
  });
};
