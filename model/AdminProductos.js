import { NotFoundError } from "../utils/notFoundError.js";

export class AdminProductos {
    constructor (pool) {
        this.pool = pool;
    }
    
    async listarProductos() {
        // Crear Coneccion dededicada para el cursor
        const cliente = await this.pool.connect();
        
        try{
            // Iniciar Transacción
            await cliente.query('BEGIN');
            
            // Declarar Cursor
            await cliente.query('DECLARE productos_cursor CURSOR FOR SELECT * FROM productos ORDER BY id');

            // 
            let resultado; // Resultado de cada Fetch
            let resultadoFinal = []; // Resultado Total
            let nombreColumnas = []; // Nombre de campos o columans BD
            const tamanoFetch = 5; // Cuantas filas traer por fetch del cursor

            do {
                resultado = await cliente.query(`FETCH ${tamanoFetch} FROM productos_cursor`);

                // Capturar los nombres de las columnas en la primera ejecución.
                if (nombreColumnas.length == 0 && resultado.fields.length > 0)
                    nombreColumnas = resultado.fields.map(field => field.name);

                // Aplanar la respuesta 
                resultadoFinal.push(...resultado.rows);
            } while (resultado.rows.length > 0);

            // Retornar un objeto que contenga tanto los productos como los nombres de las columnas
            return {
                nombreColumnas: nombreColumnas,
                productos: resultadoFinal
            }; 
        } catch(error) {
            console.error('Error al procesar productos con cursor:', error);
            // Si hay un error, hacer ROLLBACK para deshacer cualquier cambio
            await cliente.query('ROLLBACK'); 
            throw error;
        } finally {
            // Cerrar el cursor, hacer COMMIT y liberar la coneccion dedicada
            await cliente.query('CLOSE productos_cursor');
            await cliente.query('COMMIT');
            cliente.release();
        }
    }

    async agregarProducto(producto) {
        const query = "INSERT INTO productos (nombre, precio, categoria, stock) VALUES ($1, $2, $3, $4) RETURNING *";
        const resultado = await this.pool.query(query, [producto.nombre, producto.precio, producto.categoria, producto.stock]);
        
        return resultado.rows[0];
    }

    async eliminarProducto(id) {
        const resultado = await this.pool.query(`DELETE FROM productos WHERE id=$1`, [id]);
        if (resultado.rowCount === 0) {
            // Lanzar el error si ninguna fila fue afectada
            throw new NotFoundError(`Producto con ID: ${id} no encontrado para eliminación.`);
        }
    }

    async actualizarProducto(id, producto) {
        const query = 'UPDATE productos SET nombre=$2, precio=$3, categoria=$4, stock=$5 WHERE id=$1 RETURNING *';
        const resultado = await this.pool.query(query, [id, producto.nombre, producto.precio, producto.categoria, producto.stock]);
        
        if (resultado.rowCount === 0) {
            // Lanzar el error si ninguna fila fue afectada
            throw new NotFoundError(`Producto con ID: ${id} no encontrado para actualización.`);
        }

        return resultado.rows[0];
    }
}