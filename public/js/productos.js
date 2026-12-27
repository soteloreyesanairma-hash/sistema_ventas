const API = "/api/productos";

//Gestion del DOM
const cuerpoTabla = document.getElementById("cuerpoTabla");

const formProducto = document.getElementById("formProducto");
const nombre = document.getElementById("nombre");
const marca = document.getElementById("marca");
const presentacion = document.getElementById("presentacion");
const precioCompra = document.getElementById("precioCompra");
const precioVenta = document.getElementById("precioVenta");
const stockActual = document.getElementById("stockActual");
const stockMinimo = document.getElementById("stockMinimo");
const idCategoria = document.getElementById("idCategoria");

//Formulario flotante
const fondoModal = document.getElementById("fondoModal");
const abrirModal = document.getElementById("abrirModal");
const cerrarModal = document.getElementById("cerrarModal");

const tituloModal = document.getElementById("tituloModal");
const btnGuardar = document.getElementById("btnGuardar");

//null = estamos creando; con un número = estamos editando ese producto
let idEditando = null;

//Renderizar los datos obtenidos de la API REST en el cuerpo de la tabla
function dibujarTabla(productos) {
  if (productos.length === 0) {
    cuerpoTabla.innerHTML = `<tr><td colspan="9" class="has-text-centered">No hay productos</td></tr>`;
    return;
  }

  cuerpoTabla.innerHTML = "";

  productos.forEach((p) => {
    //Si el stock llegó al mínimo (o está por debajo), el número sale en rojo
    let claseStock = "";
    if (p.stock_actual <= p.stock_minimo) {
      claseStock = "stock-bajo";
    }

    cuerpoTabla.innerHTML += `
    <tr>
      <td>${p.nombre}</td>
      <td>${p.marca || ""}</td>
      <td>${p.presentacion || ""}</td>
      <td>${p.categoria}</td>
      <td>S/ ${p.precio_compra}</td>
      <td>S/ ${p.precio_venta}</td>
      <td class="${claseStock}">${p.stock_actual}</td>
      <td>${p.stock_minimo}</td>
      <td>
        <button type="button" class="button is-small is-info btn-editar"
          data-id="${p.id_producto}"
          data-nombre="${p.nombre}"
          data-marca="${p.marca || ""}"
          data-presentacion="${p.presentacion || ""}"
          data-precio-compra="${p.precio_compra}"
          data-precio-venta="${p.precio_venta}"
          data-stock-actual="${p.stock_actual}"
          data-stock-minimo="${p.stock_minimo}"
          data-id-categoria="${p.id_categoria}">Editar</button>
      </td>
    </tr>
    `;
  });

  //Cada botón Editar abre el formulario con los datos de su fila
  const botonesEditar = document.querySelectorAll(".btn-editar");
  botonesEditar.forEach((boton) => {
    boton.addEventListener("click", function () {
      abrirEditar(boton.dataset);
    });
  });
} //fin dibujarTabla()

//Abrir el formulario en modo "nuevo"
abrirModal.addEventListener("click", function () {
  idEditando = null;
  formProducto.reset();
  stockActual.disabled = false;
  tituloModal.textContent = "Nuevo producto";
  btnGuardar.textContent = "Registrar";
  fondoModal.classList.add("abierto");
});

//Abrir el formulario en modo edición, con los datos de la fila
function abrirEditar(datos) {
  idEditando = datos.id;
  nombre.value = datos.nombre;
  marca.value = datos.marca;
  presentacion.value = datos.presentacion;
  idCategoria.value = datos.idCategoria;
  precioCompra.value = datos.precioCompra;
  precioVenta.value = datos.precioVenta;
  stockActual.value = datos.stockActual;
  stockMinimo.value = datos.stockMinimo;

  //El stock no se edita aquí: cambia con las ventas, las compras o un conteo
  stockActual.disabled = true;

  tituloModal.textContent = "Editar producto";
  btnGuardar.textContent = "Guardar cambios";
  fondoModal.classList.add("abierto");
}

cerrarModal.addEventListener("click", function () {
  fondoModal.classList.remove("abierto");
});

//Si hacen clic en la parte oscura (fuera de la caja), también se cierra
fondoModal.addEventListener("click", function (e) {
  if (e.target === fondoModal) {
    fondoModal.classList.remove("abierto");
  }
});

//Enviar los datos al backend: POST si es nuevo, PUT si estamos editando
async function guardarProducto() {
  try {
    //Si hay un id en idEditando es PUT (actualizar); si no, POST (crear)
    const metodo = idEditando ? "PUT" : "POST";
    const url = idEditando ? `${API}/${idEditando}` : API;

    const datos = {
      nombre: nombre.value,
      marca: marca.value,
      presentacion: presentacion.value,
      precio_compra: precioCompra.value,
      precio_venta: precioVenta.value,
      stock_minimo: stockMinimo.value,
      id_categoria: idCategoria.value,
    };

    //El stock actual solo se envía al crear: al editar no se toca
    if (!idEditando) {
      datos.stock_actual = stockActual.value;
    }

    const respuesta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      //Si el backend mandó una lista de errores, se muestran todos
      if (resultado.errores) {
        alert(resultado.message + "\n" + resultado.errores.join("\n"));
      } else {
        alert(resultado.message);
      }
      return;
    }

    formProducto.reset();
    idEditando = null;
    fondoModal.classList.remove("abierto");
    cargarProductos();
  } catch (e) {
    console.error(e);
  }
}

formProducto.addEventListener("submit", function (e) {
  e.preventDefault(); //evita que el navegador recargue la página
  guardarProducto();
});

//¿Como accedemos a los datos? -> BACKEND
async function cargarProductos() {
  try {
    const respuesta = await fetch(API);
    const resultado = await respuesta.json();

    if (!resultado.ok) {
      alert(resultado.message);
      return;
    }

    dibujarTabla(resultado.data);
  } catch (e) {
    console.error(e);
  }
}

guardarProducto();
cargarProductos();