const { pool } = require('../config/database') //Conexión a la BD
const CAMPOS = 'nombre, marca, presentacion, precio_compra, precio_venta, stock_actual, stock_minimo, id_categoria'

const validarCampos = ({ nombre, precio_compra, precio_venta, stock_actual, stock_minimo, id_categoria } = {}) => {
    const errores = []

    if ((nombre || '').trim() === '') errores.push('El nombre es obligatorio')
    if (isNaN(Number(precio_compra)) || Number(precio_compra) <= 0) errores.push('El precio de compra debe ser un número mayor a cero')
    if (isNaN(Number(precio_venta)) || Number(precio_venta) <= 0) errores.push('El precio de venta debe ser un número mayor a cero')
    if (isNaN(Number(id_categoria)) || Number(id_categoria) <= 0) errores.push('La categoría es obligatoria')
    //El stock es opcional: si lo envían, no puede ser negativo
    if (stock_actual !== undefined && (isNaN(Number(stock_actual)) || Number(stock_actual) < 0)) errores.push('El stock actual no puede ser negativo')
    if (stock_minimo !== undefined && (isNaN(Number(stock_minimo)) || Number(stock_minimo) < 0)) errores.push('El stock mínimo no puede ser negativo')

    //Es posible tener más de un error
    return errores
}

//Listar todos los productos con el nombre de su categoría
const listarProductos = async (req, res) => {
    try {
        const [filas] = await pool.query(`
      SELECT p.id_producto, p.nombre, p.marca, p.presentacion,
       p.precio_compra, p.precio_venta,
       p.stock_actual, p.stock_minimo, p.id_categoria,
       c.nombre AS categoria
      FROM productos p
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      ORDER BY p.nombre`)
        res.status(200).json({
            ok: true,
            data: filas
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

//Buscar
//API REST => http://miaplicacion.com/api/tiendas/10
const obtenerProducto = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no puede ser negativo o cero'
            })
        }

        const [registro] = await pool.execute(`SELECT * FROM productos WHERE id_producto = ?`, [id])
        if (registro.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'No existe el producto'
            })
        }
        //Si llegamos hasta aquí, entonces SÍ existe el registro
        res.status(200).json({
            ok: true,
            data: registro[0]
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

const crearProducto = async (req, res) => {
    try {
        const errores = validarCampos(req.body) //req.body contiene todos los a registrar
        if (errores.length > 0) {
            return res.status(400).json({
                ok: false,
                message: 'Verifique los datos solicitados',
                errores
            })
        }

        const { nombre, marca, presentacion, precio_compra, precio_venta, stock_actual, stock_minimo, id_categoria } = req.body
        const consulta = `INSERT INTO productos (${CAMPOS}) VALUES (?,?,?,?,?,?,?,?)`
        const [registro] = await pool.execute(consulta,
            [nombre, marca || null, presentacion || null, precio_compra, precio_venta, stock_actual || 0, stock_minimo || 0, id_categoria])

        res.status(201).json({
            ok: true,
            id: registro.insertId
        })
    } catch (e) {
        //Si mandan un id_categoria que no existe, MySQL avisa con este código
        if (e.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                ok: false,
                message: 'La categoría indicada no existe'
            })
        }

        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}

//Eliminar un producto
const eliminarProducto = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID debe ser un número mayor a cero'
            })
        }

        const [registro] = await pool.execute(`DELETE FROM productos WHERE id_producto = ?`, [id])
        if (registro.affectedRows === 0) {
            return res.status(404).json({
                ok: false,
                message: 'No existe el producto'
            })
        }

        res.status(200).json({
            ok: true,
            message: 'Producto eliminado'
        })
    } catch (e) {
        //Si el producto ya está en una venta o en un combo, MySQL no deja borrarlo
        if (e.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                ok: false,
                message: 'No se puede eliminar: el producto tiene ventas o combos asociados'
            })
        }

        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}


const actualizarProducto = async (req, res) => {
    try {
        //Obtenemos el id de la tienda (obtenerTrabajador)
        const id = Number(req.params.id)

        if (id < 0) {
            return res.status(400).json({
                ok: false,
                message: 'El ID no puede ser negativo'
            })
        }

        //Validar los campos (crearTrabajador)
        const errores = validarCampos(req.body)
        if (errores.length > 0) {
            return res.status(400).json({
                ok: false,
                message: 'Verifique los datos solicitados',
                errores
            })
        }

        //¿Y si el ID no existe?
        const [existe] = await pool.execute('SELECT id_producto FROM productos WHERE id_producto = ?', [id])
        if (existe.length === 0) {
            return res.status(404).json({
                ok: false,
                message: 'El ID no existe'
            })
        }

        //Finalmente actualizaremos...
        const consulta = 'UPDATE productos SET nombre=?, marca=?, presentacion=?, precio_compra=?, precio_venta=?, stock_minimo=?, id_categoria=? WHERE id_producto=?'
        const { nombre, marca, presentacion, precio_compra, precio_venta, stock_minimo, id_categoria } = req.body
        await pool.execute(consulta,
            [nombre, marca || null, presentacion || null, precio_compra, precio_venta, stock_minimo || 0, id_categoria, id])

        res.status(200).json({
            ok: true,
            message: 'Producto actualizado'
        })
        if (registro.affectedRows === 0) {
            return res.status(404).json({
                ok: false,
                message: 'No existe el producto'
            })
        }

        res.status(200).json({
            ok: true,
            message: 'Producto actualizado'
        })
    } catch (e) {
        if (e.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                ok: false,
                message: 'La categoría indicada no existe'
            })
        }

        console.error(e)
        res.status(500).json({
            ok: false,
            message: 'Error interno en el servidor'
        })
    }
}


module.exports = {
    listarProductos,
    obtenerProducto,
    crearProducto,
    eliminarProducto,
    actualizarProducto
}