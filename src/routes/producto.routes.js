const { Router } = require('express')
const procesosController = require('../controllers/producto.controller')
const router = Router();

router.get('/', procesosController.listarProductos)
router.get('/:id', procesosController.obtenerProducto)
router.post('/', procesosController.crearProducto)
router.delete('/:id', procesosController.eliminarProducto)
router.put('/:id', procesosController.actualizarProducto)

module.exports = router;