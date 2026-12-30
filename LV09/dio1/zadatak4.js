// Capturing grupe:
//   1 - uvlačenje ispred petlje        ([ \t]*)
//   2 - inicijalizacija                ([^;]*?)
//   3 - uslov                          ([^;]*?)
//   4 - korak                          (.*?)
//   5 - tijelo petlje                  ((?:[^{}]|\{[^{}]*\})*)
// Tijelo smije sadržavati jedan nivo vitičastih zagrada (npr. if blok).
const REGEX_FOR =
  /([ \t]*)\bfor\s*\(\s*([^;]*?)\s*;\s*([^;]*?)\s*;\s*(.*?)\s*\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;

// Ograničenja: jednostavne neugniježđene petlje bez continue naredbi.
// Kod "for (int i=0; ...)" deklaracija prelazi ispred while petlje, pa dvije
// takve petlje u istom bloku daju dvostruku deklaraciju varijable i.
function forUWhile(kod) {
  return kod.replace(REGEX_FOR, function (petlja, uvlacenje, pocetak, uslov, korak, tijelo) {
    let uvlacenjeTijela = uvlacenje + '    ';

    if (tijelo.includes('\n')) {
      // Preuzima se uvlačenje prve naredbe, a uklanjaju prazan početak i kraj
      let prvo = tijelo.match(/\n([ \t]+)\S/);
      if (prvo !== null) {
        uvlacenjeTijela = prvo[1];
      }
      tijelo = tijelo.replace(/^[ \t]*\n/, '').trimEnd();
    } else if (tijelo.trim() !== '') {
      tijelo = uvlacenjeTijela + tijelo.trim();
    } else {
      tijelo = '';
    }

    let rezultat = '';
    if (pocetak !== '') {
      rezultat += uvlacenje + pocetak + ';\n';
    }
    // Prazan uslov u for petlji znači beskonačnu petlju
    rezultat += uvlacenje + 'while (' + (uslov || '1') + ') {\n';
    if (tijelo !== '') {
      rezultat += tijelo + '\n';
    }
    if (korak !== '') {
      rezultat += uvlacenjeTijela + korak + ';\n';
    }
    return rezultat + uvlacenje + '}';
  });
}

window.onload = function () {
  document.getElementById('pretvori').addEventListener('click', function () {
    document.getElementById('izlaz').value = forUWhile(document.getElementById('ulaz').value);
  });
};
