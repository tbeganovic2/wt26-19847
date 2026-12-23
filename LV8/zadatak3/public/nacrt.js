let naslovEl, opisEl, kategorijaEl, porukaEl;

window.onload = function () {
  naslovEl = document.getElementById('naslov');
  opisEl = document.getElementById('opis');
  kategorijaEl = document.getElementById('kategorija');
  porukaEl = document.getElementById('poruka');

  // Automatsko dohvatanje prethodno sačuvanog nacrta
  posaljiZahtjev('GET', '/nacrt', null, function (status, odgovor) {
    if (status === 200 && odgovor.postoji) {
      naslovEl.value = odgovor.nacrt.naslov;
      opisEl.value = odgovor.nacrt.opis;
      kategorijaEl.value = odgovor.nacrt.kategorija;
      prikaziPoruku('Učitan je prethodno sačuvani nacrt', false);
    } else if (status === 200) {
      prikaziPoruku(odgovor.poruka, false);
    }
  });

  document.getElementById('sacuvaj').addEventListener('click', function () {
    const podaci = {
      naslov: naslovEl.value,
      opis: opisEl.value,
      kategorija: kategorijaEl.value
    };
    posaljiZahtjev('POST', '/nacrt', podaci, function (status, odgovor) {
      if (status === 200) {
        prikaziPoruku(odgovor.poruka, false);
      } else {
        prikaziPoruku(odgovor.greska || 'Greška pri čuvanju nacrta', true);
      }
    });
  });

  document.getElementById('obrisi').addEventListener('click', function () {
    posaljiZahtjev('DELETE', '/nacrt', null, function (status, odgovor) {
      if (status === 200) {
        naslovEl.value = '';
        opisEl.value = '';
        kategorijaEl.value = '';
        prikaziPoruku(odgovor.poruka, false);
      } else {
        prikaziPoruku('Greška pri brisanju nacrta', true);
      }
    });
  });
};

function prikaziPoruku(tekst, greska) {
  porukaEl.textContent = tekst;
  porukaEl.className = greska ? 'greska' : 'uspjeh';
}

function posaljiZahtjev(metoda, url, podaci, fnCallback) {
  const ajax = new XMLHttpRequest();

  ajax.onreadystatechange = function () {
    if (ajax.readyState === 4) {
      let odgovor = {};
      try {
        odgovor = JSON.parse(ajax.responseText);
      } catch (e) {
        prikaziPoruku('Neispravan odgovor servera', true);
        return;
      }
      fnCallback(ajax.status, odgovor);
    }
  };

  ajax.open(metoda, url, true);
  if (podaci !== null) {
    ajax.setRequestHeader('Content-Type', 'application/json');
    ajax.send(JSON.stringify(podaci));
  } else {
    ajax.send();
  }
}
