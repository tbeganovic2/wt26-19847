// a) Jedna ili više cifara, donja crta, pa dva ili više bilo kojih znakova
const REGEX_OZNAKA = /^\d+_.{2,}$/;

// b) Datum u formatu dd-mm-yyyy: dan 01-31, mjesec 01-12, godina četiri cifre
// Provjerava se format i raspon vrijednosti, ali ne i broj dana u pojedinom
// mjesecu, pa npr. 31-02-2026 prolazi provjeru.
const REGEX_DATUM = /^(0[1-9]|[12]\d|3[01])-(0[1-9]|1[0-2])-\d{4}$/;

function poveziPolje(idPolja, idPoruke, regex) {
  let polje = document.getElementById(idPolja);
  let poruka = document.getElementById(idPoruke);

  polje.addEventListener('input', function () {
    if (polje.value === '') {
      poruka.textContent = '';
      return;
    }
    let ispravno = regex.test(polje.value);
    poruka.textContent = ispravno ? 'ispravno' : 'neispravno';
    poruka.className = ispravno ? 'uspjeh' : 'greska';
  });
}

window.onload = function () {
  poveziPolje('oznaka', 'porukaOznaka', REGEX_OZNAKA);
  poveziPolje('datum', 'porukaDatum', REGEX_DATUM);
};
