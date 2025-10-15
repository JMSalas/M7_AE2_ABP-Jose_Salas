export function validarProducto(producto) {
    const errors = [];

    // Verificar si el objeto producto existe
    if (!producto || typeof producto !== 'object') {
        errors.push("Los datos del producto son inválidos o faltan.");
        return { isValid: false, errors };
    }

    // Verificar campo 'nombre'
    if (!producto.nombre || typeof producto.nombre !== 'string' || producto.nombre.trim().length === 0) {
        errors.push("El nombre del producto es obligatorio.");
    }

    // Verificar campo 'precio'
    if (producto.precio === undefined || producto.precio === null || isNaN(Number(producto.precio))) {
        errors.push("El precio es obligatorio y debe ser un número.");
    } else {
        const precio = Number(producto.precio);
        if (precio <= 0) {
            errors.push("El precio debe ser un valor positivo.");
        }
    }

    // Verificar campo 'categoria'
    if (!producto.categoria || typeof producto.categoria !== 'string' || producto.categoria.trim().length === 0) {
        errors.push("La categoría es obligatoria.");
    }
    
    // Verificar campo 'stock'
    if (producto.stock === undefined || producto.stock === null || isNaN(Number(producto.stock))) {
        errors.push("El stock es obligatorio y debe ser un número entero.");
    } else {
        const stock = Number(producto.stock);
        if (!Number.isInteger(stock) || stock < 0) {
            errors.push("El stock debe ser un número entero no negativo.");
        }
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}