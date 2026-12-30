// Vraća pozitivan cijeli broj ili null ako vrijednost nije ispravna.
// Prihvata se broj (5) ili tekst sastavljen samo od cifara ("5").
function pozitivanCijeliBroj(vrijednost) {
  if (typeof vrijednost === 'string' && /^\d+$/.test(vrijednost)) {
    vrijednost = Number(vrijednost);
  }
  return Number.isSafeInteger(vrijednost) && vrijednost > 0 ? vrijednost : null;
}

// Registruje se nakon svih ruta. Express 5 ovdje prosljeđuje i greške iz
// async funkcija, pa rute ne moraju imati try/catch za greške baze.
function obradaGreske(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ greska: 'Tijelo zahtjeva nije ispravan JSON.' });
  }
  // Detalji greške idu samo u konzolu servera, a ne korisniku
  console.error(err.message);
  res.status(500).json({ greska: 'Greška pri radu s bazom podataka.' });
}

module.exports = { pozitivanCijeliBroj, obradaGreske };
