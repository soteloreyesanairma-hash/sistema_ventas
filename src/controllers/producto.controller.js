const { pool } = require('../config/database') //Conexión a la BD

//Listar todos los productos con el nombre de su categoría
const listar = async (req, res) => {
    try {
        const [filas] = await pool.query(`
      SELECT p.id_producto, p.nombre, p.marca, p.presentacion,
             p.precio_compra, p.precio_venta,
             p.stock_actual, p.stock_minimo,
             c.nombre AS categoria
      FROM productos p
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      ORDER BY p.nombre`)
        res.json(filas)
    } catch (e) {
        res.status(500).json({ mensaje: 'Error al listar los productos', error: e.message })
    }
}

module.exports = {
    listar
}