import express from "express";
import { AdminProductos } from "../model/AdminProductos.js";
import { pool } from "../db/pool.js";
import { validarProducto } from "../utils/validarProducto.js";

export const routerProductos = express.Router()

// Middleware recibir JSON en req
routerProductos.use(express.json());

// Middleware de Validación (para POST y PUT)
// Se puede optimizar para manejar req.body en general
const validarProductoMiddleware = (req, res, next) => {
    const resultadoValidacion = validarProducto(req.body);
    
    if (!resultadoValidacion.isValid) {
        // Si hay errores, responder con 400 Bad Request
        console.error("Error de validación:", resultadoValidacion.errors);
        return res.status(400).json({
            error: {
                message: `Error de validación de datos (${res.statusCode}).`,
                errors: resultadoValidacion.errors
            },
        });
    }
    
    // Si la validación es exitosa, pasar al siguiente middleware (o al handler de la ruta)
    next();
};

// Administrador Productos
const admin = new AdminProductos(pool);

// Rutas luego de /productos) 
routerProductos.route('/')
    .get(async (req, res) => {
        // Listar Productos
        const resultados = await admin.listarProductos();
    
        // Renderizar lista de productos
        return res.status(200).render("productos", {
            title: "Stock~Master",
            headers: resultados.nombreColumnas,
            productos: resultados.productos,
            pageScripts: ["scriptNavbar","scriptProductos"],
        });
    })
    .post(validarProductoMiddleware, async (req, res) => {
        // Agregar Producto
        const resultado = await admin.agregarProducto(req.body);

        // Si se agrega el nuevo contacto, enviar la respuesta 201 y producto agregado.
        return res.status(201).json(resultado); 
    });

routerProductos.route('/:id')
    .delete(async (req, res) => {
        // Eliminar Producto
        await admin.eliminarProducto(req.params.id);

        // Responder con el código estándar para DELETE exitoso sin contenido.
        return res.sendStatus(204); // 204 No Content
    })
    .put(validarProductoMiddleware, async (req, res) => {
        // Actualizar la producto.
        const producto = await admin.actualizarProducto(req.params.id, req.body);

        // Si se actualiza el producto, enviar la respuesta 201 y el producto actualizado.
        return res.status(201).json(producto);
    })