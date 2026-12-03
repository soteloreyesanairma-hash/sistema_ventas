CREATE DATABASE sistema_ventas;
USE sistema_ventas;

CREATE TABLE categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80)
);

CREATE TABLE productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    marca VARCHAR(50),
    presentacion VARCHAR(30),
    precio_compra DECIMAL(10,2),
    precio_venta DECIMAL(10,2),
    stock_actual INT,
    stock_minimo INT,
    id_categoria INT,
    CONSTRAINT FK_productos_categoria
	FOREIGN KEY (id_categoria)
	REFERENCES categorias(id_categoria)
);

CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    telefono CHAR(9)
);

CREATE TABLE combos (
    id_combo INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100),
    descripcion VARCHAR(200),
    precio_venta DECIMAL(10,2),
    id_categoria INT,
    CONSTRAINT FK_combos_categoria
	FOREIGN KEY (id_categoria)
	REFERENCES categorias(id_categoria)
);

CREATE TABLE combo_detalle (
    id_combo_detalle INT AUTO_INCREMENT PRIMARY KEY,
    cantidad INT,
    id_combo INT,
    id_producto INT,
    CONSTRAINT FK_combo_detalle_combo
	FOREIGN KEY (id_combo)
	REFERENCES combos(id_combo),
    CONSTRAINT FK_combo_detalle_producto
	FOREIGN KEY (id_producto)
	REFERENCES productos(id_producto)
);

CREATE TABLE ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE,
    metodo_pago VARCHAR(20),
    total DECIMAL(10,2),
    estado VARCHAR(20),          -- 'PAGADO' o 'PENDIENTE'
    id_cliente INT,
    CONSTRAINT FK_ventas_cliente
	FOREIGN KEY (id_cliente)
	REFERENCES clientes(id_cliente)
);

-- Cada línea de la venta es un producto O un combo
CREATE TABLE detalle_venta (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    cantidad INT,
    precio_unitario DECIMAL(10,2),
    subtotal DECIMAL(10,2),
    ganancia DECIMAL(10,2),
    id_venta INT,
    id_producto INT,
    id_combo INT,
    CONSTRAINT FK_detalle_venta
	FOREIGN KEY (id_venta)
	REFERENCES ventas(id_venta),
    CONSTRAINT FK_detalle_producto
	FOREIGN KEY (id_producto)
	REFERENCES productos(id_producto),
    CONSTRAINT FK_detalle_combo
	FOREIGN KEY (id_combo)
	REFERENCES combos(id_combo)
);

CREATE TABLE movimientos (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(10),          -- 'INGRESO' o 'EGRESO'
    concepto VARCHAR(100),
    monto DECIMAL(10,2),
    fecha DATE
);

-- ========== DATOS ==========

-- Categorías: 1 = DETERGENTE, 2 = AYUDIN, 3 = JABON, 4 = COMBO
INSERT INTO categorias (nombre) VALUES
('DETERGENTE'),
('AYUDIN'),
('JABON'),
('COMBO');

-- El último valor de cada fila es id_categoria
INSERT INTO productos
(nombre, marca, presentacion, precio_compra, precio_venta, stock_actual, stock_minimo, id_categoria) VALUES
('BOLIVAR PROTECCION MICELAR', 'BOLIVAR', '750 g', 4.33, 8.50, 15, 5, 1),
('BOLIVAR CUIDADO TOTAL', 'BOLIVAR', '730 g', 4.33, 8.00, 15, 5, 1),
('BOLIVAR CUIDADO BEBES Y NIÑOS', 'BOLIVAR', '730 g', 4.33, 8.50, 15, 5, 1),
('BOLIVAR CUIDADO Y SUAVIDAD', 'BOLIVAR', '730 g', 4.33, 8.00, 15, 5, 1),
('BOLIVAR CUIDADO TOTAL', 'BOLIVAR', '320 g', 2.17, 4.50, 30, 5, 1),
('AYUDIN LIQUIDO', 'AYUDIN', '900 ml', 5.83, 12.00, 12, 5, 2),
('JABON BOLIVAR FLORAL', 'BOLIVAR', '190 g', 1.83, 3.00, 48, 5, 3);

INSERT INTO clientes (nombres) VALUES
('Digna Ascencion'),
('Susana'),
('Maria Milagros'),
('Cyntia Rosario'),
('Jessica'),
('Yovana'),
('Fabiola'),
('Veronica'),
('Rosa Amelia'),
('Ana Irma');

INSERT INTO combos (nombre, descripcion, precio_venta, id_categoria) VALUES
('Combo Bolivar 730g + Ayudin + Jabon', 'UN BOLIVAR DE 730 EN CUALQUIER PRESENTACION, UN AYUDIN LIQUIDO Y UN JABON', 22.50, 4),
('Combo Bolivar 320g + Jabon', 'BOLIVAR DE 320 MAS UN JABON BOLIVAR FLORAL', 7.50, 4),
('Combo 2 Bolivar 730g + Jabon', '2 DETERGENTE BOLIVAR DE 730g MAS UN JABON FLORAL', 19.00, 4);

-- cantidad, id_combo, id_producto
INSERT INTO combo_detalle (cantidad, id_combo, id_producto) VALUES
(1, 1, 1),
(1, 1, 6),
(1, 1, 7),
(1, 2, 5),
(1, 2, 7),
(2, 3, 1),
(1, 3, 7);

-- Totales = suma del detalle de cada venta
INSERT INTO ventas (fecha, metodo_pago, total, id_cliente, estado) VALUES
('2026-10-01', 'YAPE', 22.50, 1, 'PAGADO'),
('2026-10-01', 'YAPE', 19.00, 2, 'PAGADO'),
('2026-10-02', 'YAPE', 31.00, 3, 'PAGADO'),
('2026-10-02', 'YAPE', 19.00, 4, 'PAGADO'),
('2026-10-02', 'YAPE', 19.00, 5, 'PAGADO'),
('2026-10-02', 'YAPE', 22.50, 6, 'PAGADO'),
('2026-10-02', 'YAPE', 19.00, 7, 'PAGADO'),
('2026-10-02', 'YAPE', 22.50, 8, 'PAGADO'),
('2026-10-02', 'YAPE', 22.00, 9, 'PAGADO'),
('2026-10-02', 'YAPE', 22.50, 10, 'PAGADO');

-- cantidad, precio_unitario, subtotal, ganancia, id_venta, id_producto, id_combo
INSERT INTO detalle_venta
(cantidad, precio_unitario, subtotal, ganancia, id_venta, id_producto, id_combo) VALUES
(1, 22.50, 22.50, 10.51, 1, NULL, 1),
(1, 19.00, 19.00, 8.01, 2, NULL, 3),
(1, 22.50, 22.50, 10.51, 3, NULL, 1),
(1, 8.50, 8.50, 4.17, 3, 1, NULL),
(1, 19.00, 19.00, 8.01, 4, NULL, 3),
(1, 19.00, 19.00, 8.01, 5, NULL, 3),
(1, 22.50, 22.50, 10.51, 6, NULL, 1),
(1, 19.00, 19.00, 8.01, 7, NULL, 3),
(1, 22.50, 22.50, 10.51, 8, NULL, 1),
(2, 8.00, 16.00, 7.34, 9, 4, NULL),
(2, 3.00, 6.00, 2.34, 9, 7, NULL),
(5, 4.50, 22.50, 11.65, 10, 5, NULL);

-- Ingresos: una fila por venta pagada (total S/219.00)
INSERT INTO movimientos (tipo, concepto, monto, fecha) VALUES
('INGRESO', 'VENTA 1 - YAPE', 22.50, '2026-10-01'),
('INGRESO', 'VENTA 2 - YAPE', 19.00, '2026-10-01'),
('INGRESO', 'VENTA 3 - YAPE', 31.00, '2026-10-02'),
('INGRESO', 'VENTA 4 - YAPE', 19.00, '2026-10-02'),
('INGRESO', 'VENTA 5 - YAPE', 19.00, '2026-10-02'),
('INGRESO', 'VENTA 6 - YAPE', 22.50, '2026-10-02'),
('INGRESO', 'VENTA 7 - YAPE', 19.00, '2026-10-02'),
('INGRESO', 'VENTA 8 - YAPE', 22.50, '2026-10-02'),
('INGRESO', 'VENTA 9 - YAPE', 22.00, '2026-10-02'),
('INGRESO', 'VENTA 10 - YAPE', 22.50, '2026-10-02');

-- ========== REVISAR ==========

SELECT * FROM categorias;
SELECT * FROM productos;
SELECT * FROM clientes;
SELECT * FROM combos;
SELECT * FROM combo_detalle;
SELECT * FROM ventas;
SELECT * FROM detalle_venta;
SELECT * FROM movimientos;