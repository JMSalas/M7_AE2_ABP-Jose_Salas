import { productosFetch } from "./productosFetch.js";

class ProductosUI {
    constructor (test = false) {
        this.formAgregarProducto = document.querySelector('#formAgregarProducto');
        this.nombreInput = this.formAgregarProducto.querySelector('#nombreInput');
        this.precioInput = this.formAgregarProducto.querySelector('#precioInput');
        this.categoriaInput = this.formAgregarProducto.querySelector('#categoriaInput');
        this.stockInput = this.formAgregarProducto.querySelector('#stockInput');
        this.productosTableBody = document.querySelector('tbody');
        this.emptyAlert = document.querySelector('#emptyAlert');
        this.actualizarProductoModal = document.querySelector('#actualizarProducto');
        this.formActualizarProducto = this.actualizarProductoModal.querySelector('#formActualizarProducto');
        this.nuevoNombreInput = this.formActualizarProducto.querySelector('#nuevoNombreInput');
        this.nuevoPrecioInput = this.formActualizarProducto.querySelector('#nuevoPrecioInput');
        this.nuevaCategoriaInput = this.formActualizarProducto.querySelector('#nuevaCategoriaInput');
        this.nuevoStockInput = this.formActualizarProducto.querySelector('#nuevoStockInput');
        this.updateButton = this.actualizarProductoModal.querySelector('#updateButton');
        this.spanId = this.actualizarProductoModal.querySelector('#spanId');
        this.test = test;
        this.tableRow = undefined; // Fila de la tabla productos, seleccionada actualmente
    }

    // Cambiar la visibilidad de la tabla y la alerta de "Inventario vacío" cuando la tabla de productos este vacia 
    toogleAlertAndTable(isTableEmpty) {
        if (isTableEmpty) {
            this.productosTableBody.parentElement.classList.toggle('d-none');
            emptyAlert.classList.toggle('d-none');  
        }
    }

    // Agregar un producto a la tabla de productos HTML
    agregarProducto(producto) {
        // Crear un nuevo elemento fila
        const tableRow = document.createElement('tr');
        // Agregar contenido HTML con informacion del producto agregado
        tableRow.innerHTML = `
            <th>${ producto.id }</th>
            <td data-nombre>${ producto.nombre }</td>
            <td data-precio>${ producto.precio }</td>
            <td data-categoria>${ producto.categoria }</td>
            <td data-stock>${ producto.stock }</td>
            <td class="smallColumn">
                <div class="d-flex justify-content-evenly">
                    <button class="btn btn-outline-dark" data-id="${ producto.id }" data-bs-toggle="modal" data-bs-target="#actualizarProducto"><i class="bi bi-pencil-square"></i> Editar</button>
                    <button class="btn btn-outline-danger" data-id="${ producto.id }" data-button="delete"><i class="bi bi-trash3-fill"></i> Eliminar</button>     
                </div>
            </td>
        `;

        // Verificar y cambiar visibilidad de la tabla de productos y alerta agenda vacía 
        this.toogleAlertAndTable (!this.productosTableBody.childElementCount);
        // Agregar nueva fila a la tabla de productos
        this.productosTableBody.appendChild(tableRow);
        this.formAgregarProducto.reset();
    }

   // Eliminar un prodcuto de la tabla de productos HTML
    eliminarProducto() {
        // Eliminar fila de producto seleccionado
        this.tableRow.remove();
        // Verificar y cambiar visibilidad de la tabla de productos y alerta de agenda vacía 
        this.toogleAlertAndTable (!this.productosTableBody.childElementCount);
    }

    // Cargar datos en Modal de Producto a Editar
    cargarDatosModal(id) {
        // Transferir id al boton del modal
        this.updateButton.setAttribute('data-id',id);
        // Actualizar span del Modal
        this.spanId.textContent = id; 

        // Obtener las celdas de datos dentro de la fila
        const nombreCell = this.tableRow.querySelector('[data-nombre]');
        const precioCell = this.tableRow.querySelector('[data-precio]');
        const categoriaCell = this.tableRow.querySelector('[data-categoria]');
        const stockCell = this.tableRow.querySelector('[data-stock]');
        
        // Extraer valores y cargar en el Modal
        this.nuevoNombreInput.value = nombreCell.textContent.trim();
        this.nuevoPrecioInput.value = precioCell.textContent.trim();
        this.nuevaCategoriaInput.value = categoriaCell.textContent.trim();
        this.nuevoStockInput.value = stockCell.textContent.trim();

        // Deshabilitar el botón de actualización al cargar los datos
        this.updateButton.disabled = true;
    }

    // Actualizar datos en la tabla de productos con datos del producto actualizado
    actualizarProducto(producto) {
        // Obtener las celdas de datos dentro de la fila
        const tdNombre = this.tableRow.querySelector('[data-nombre]');
        const tdPrecio = this.tableRow.querySelector('[data-precio]');
        const tdCategoria = this.tableRow.querySelector('[data-categoria]');
        const tdStock = this.tableRow.querySelector('[data-stock]');

        tdNombre.textContent = producto.nombre;
        tdPrecio.textContent = producto.precio;
        tdCategoria.textContent = producto.categoria;
        tdStock.textContent = producto.stock;
    }

    // Mostrar error como un Toast
    showToast(message, type = 'danger', title = 'Error') {
        const toastElement = document.querySelector('#toastError');
        const toastHeader = toastElement.querySelector('.toast-header strong');
        const toastBody = document.querySelector('#toastErrorMessage');

        // Actualizar el contenido y titulo
        toastHeader.textContent = title;
        toastBody.textContent = message;

        // Elimina cualquier clase de fondo anterior (peligro, éxito, etc.)
        toastElement.classList.remove('text-bg-danger', 'text-bg-success', 'text-bg-warning', 'text-bg-info');
        toastElement.classList.add(`text-bg-${type}`);
        
        // Inicializar y mostrar el Toast
        const toast = new bootstrap.Toast(toastElement, {
            autohide: true,
            delay: 5000 // Se oculta después de 5 segundos
        });
        toast.show();
    }

    // Agregar listeners a los elementos de la intefaz
    addListeners() {
        // Agregar EventListener al formulario agregar producto
        this.formAgregarProducto.addEventListener('submit', async (event) => {
            // Detener el envío tradicional del formulario
            event.preventDefault();

            // Preparar datos a enviar
            const data = {
                nombre : this.nombreInput.value.trim(),
                precio : this.precioInput.value,
                categoria : this.categoriaInput.value.trim(),
                stock : this.stockInput.value.trim()
            };

            // Datos Erroneos de prueba que serán mal validados
            // const data = {precio: 1200.50, categoria: "Electrónica", stock: 5.8};

            try {
                const producto = await productosFetch('/productos',
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data) 
                    }
                );
                
                this.agregarProducto(producto);
                this.showToast(`Producto ${producto.nombre} (ID: ${producto.id}) agregado exitosamente.`, 'success', 'Operación Exitosa');

            } catch (error) {
                this.showToast(error.message);
            }
        });

        // Agregar EventListener 'click' al tbody de la tabla de productos si existe.
        // Determinar si el evento fue generado por un boton eliminar
        // Eliminar producto asociada al boton
        this.productosTableBody.addEventListener('click',async(event) => {
            const btnEliminar = event.target.closest('[data-button="delete"]');
            const btnEditar = event.target.closest('[data-bs-toggle="modal"]');

            if (btnEliminar) {
                // Fila de la tabla productos que será eliminada
                this.tableRow = btnEliminar.closest('tr');
                
                try {
                    // Enviar la solicitud DELETE usando productosFetch
                    await productosFetch(`/productos/${this.test?999:btnEliminar.dataset.id}`, 
                        {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' },
                        }
                    );

                    this.eliminarProducto();
                    this.showToast(`Producto ID: ${btnEliminar.dataset.id} eliminado exitosamente.`, 'success', 'Eliminación Exitosa'); 

                }catch(error){
                    this.showToast(error.message);
                }
            }

            if (btnEditar) {
                // Fila de la tabla productos que será actualizada
                this.tableRow = btnEditar.closest('tr');
                this.cargarDatosModal(btnEditar.dataset.id);
            }
        }); 
       
        // Agregar EventListener al formulario editar tarea en el modal
        this.formActualizarProducto.addEventListener('submit', async (event) => {
            // Detener el envío tradicional del formulario
            event.preventDefault();
            
            // Preparar datos a enviar
            const data = {
                nombre : this.nuevoNombreInput.value.trim(),
                precio : this.nuevoPrecioInput.value,
                categoria : this.nuevaCategoriaInput.value.trim(),
                stock : this.nuevoStockInput.value
            };

            // Datos Erroneos de prueba que serán mal validados
            // const data = {
            //     nombre: "", 
            //     precio: -10, 
            //     categoria: "Electrónica",
            //     stock: 5.5
            // };

            try {
                // Enviar la solicitud POST usando Fetch
                const producto = await productosFetch(`/productos/${this.test?999:this.updateButton.dataset.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data) 
                });

                this.actualizarProducto(producto);
                bootstrap.Modal.getOrCreateInstance(this.actualizarProductoModal).hide();
                this.showToast(`Producto ${producto.nombre} (ID: ${producto.id}) actualizado exitosamente.`, 'success', 'Actualización Exitosa');

            } catch (error) {
                this.showToast(error.message);
            }
        });

        this.formActualizarProducto.addEventListener('input', () => {
            // Habilitar el botón si hay interacción con el formulario
            this.updateButton.disabled = false;
        });

    } // Fin addListeners
} // Fin clase

// MAIN
document.addEventListener("DOMContentLoaded", () => {
    const adminUI = new ProductosUI();
    adminUI.addListeners();
});