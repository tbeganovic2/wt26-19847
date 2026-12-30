// Grupe: $1 - tri velika slova, $2 - prve dvije cifre, $3 - posljednje dvije cifre
const REGEX_OZNAKE = /\[([A-Z]{3})-(\d{2})(\d{2})\]/g;

function pronadjiOznake(tekst) {
  // match vraća null ako nema podudaranja
  return tekst.match(REGEX_OZNAKE) || [];
}

function maskirajOznake(tekst, samoPrveDvije) {
  let zamjena = samoPrveDvije ? '[$1-**$3]' : '[$1-****]';
  return tekst.replace(REGEX_OZNAKE, zamjena);
}

window.onload = function () {
  document.getElementById('maskiraj').addEventListener('click', function () {
    let tekst = document.getElementById('biljeska').value;
    let nacin = document.querySelector('input[name="nacin"]:checked').value;
    let oznake = pronadjiOznake(tekst);

    document.getElementById('pronadjene').textContent =
      oznake.length === 0 ? 'Nema pronađenih oznaka.' : oznake.join(', ');
    document.getElementById('rezultat').textContent =
      maskirajOznake(tekst, nacin === 'prveDvije');
  });
};
