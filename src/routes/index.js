const { Router } = require('express')
const router = Router()

//Ruta de prueba para saber que la API responde
router.get('/', (req, res) => {
  res.json({ mensaje: 'API sistema_ventas funcionando' })
})

module.exports = router