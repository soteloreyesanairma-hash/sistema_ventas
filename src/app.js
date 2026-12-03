const path = require('path')
const express = require('express') //Este es el Framework
const routes = require('./routes') //Estas son las rutas

const app = express() //Iniciamos la app
app.use(express.json()) // aplicacion en comunicacion con JSON

//Con esto hace que ahora sirve toda la crapeta "public"
app.use(express.static(path.join(__dirname, '..', 'public')))

//Habilitamos las rutas de todos los módulos (index.js)
app.use('/api', routes)
module.exports = app