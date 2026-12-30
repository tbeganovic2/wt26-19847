-- Kreira bazu i tabele za sva tri zadatka i popunjava ih početnim podacima.
-- Pokretanje: phpMyAdmin -> Import, ili
--   C:\xampp\mysql\bin\mysql -u root --default-character-set=utf8mb4 -e "source baza.sql"
-- Ponovno pokretanje vraća podatke na početno stanje.

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS wt_lv09
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wt_lv09;

-- Zadatak 1
DROP TABLE IF EXISTS artikli;
CREATE TABLE artikli (
  id INT AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(100) NOT NULL,
  kolicina INT NOT NULL,
  CHECK (kolicina >= 0)
);

INSERT INTO artikli (naziv, kolicina) VALUES
  ('Sveska A4', 25),
  ('Hemijska olovka', 100),
  ('Kalkulator', 5),
  ('USB kabl', 0),
  ('Bežični miš', 12);

-- Zadatak 2
DROP TABLE IF EXISTS prijave;
CREATE TABLE prijave (
  id INT AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(100) NOT NULL,
  kontakt VARCHAR(100) NOT NULL,
  internaNapomena VARCHAR(255)
);

INSERT INTO prijave (naziv, kontakt, internaNapomena) VALUES
  ('Neispravna rasvjeta u hodniku', 'prijava1@example.com', 'Čeka se ponuda izvođača'),
  ('Pokvaren projektor u sali', 'prijava2@example.com', 'Garancija je istekla'),
  ('Spor internet u biblioteci', 'prijava3@example.com', 'Provjeriti pristupnu tačku'),
  ('Oštećena stolica', 'prijava4@example.com', NULL);

-- Zadatak 3
DROP TABLE IF EXISTS stavka;
CREATE TABLE stavka (
  id INT AUTO_INCREMENT PRIMARY KEY,
  naziv VARCHAR(100) NOT NULL,
  kategorija VARCHAR(50) NOT NULL,
  kolicina INT NOT NULL
);

INSERT INTO stavka (naziv, kategorija, kolicina) VALUES
  ('Monitor', 'Elektronika', 8),
  ('Tastatura', 'Elektronika', 15),
  ('Web kamera', 'Elektronika', 4),
  ('Radni sto', 'Namještaj', 6),
  ('Uredska stolica', 'Namještaj', 10),
  ('Papir A4', 'Kancelarijski materijal', 50),
  ('Marker', 'Kancelarijski materijal', 30);
