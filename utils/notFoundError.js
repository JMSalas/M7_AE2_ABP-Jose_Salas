export class NotFoundError extends Error {
    constructor(message = "Recurso no encontrado.") {
        super(message);
        this.name = 'NotFoundError';
        this.statusCode = 404; // Propiedad clave para el middleware
    }
}