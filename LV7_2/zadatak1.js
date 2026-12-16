const express = require('express');
const path = require('path');

const app = express();

// Sve datoteke iz foldera zadatak1 (index.html, stranica1.html, ...) se
// serviraju kao statičke, npr. http://localhost:8080/index.html
app.use(express.static(path.join(__dirname, 'zadatak1')));

app.listen(8080);
