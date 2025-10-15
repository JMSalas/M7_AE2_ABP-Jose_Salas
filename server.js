import express from "express";
import { engine } from "express-handlebars";
import path from "path";
import { fileURLToPath } from "url";
import { routerProductos } from "./routes/routerProductos.js";
import chalk from "chalk";

// Recrear __dirname para ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear aplicacion
const app = express();

// Configuración del motor de vistas Handlebars
app.engine(
  ".hbs",
  engine({
    defaultLayout: "main", // El layout principal por defecto (ej. views/layouts/main.handlebars)
    layoutsDir: path.join(__dirname, "views/layouts"), // Directorio de los layouts
    partialsDir: path.join(__dirname, "views/partials"), // Directorio de los partials
    extname: ".hbs", // La extensión de los archivos de plantilla
    // Helpers
    helpers: {
      actualYear() {
        const actualDate = new Date();
        return actualDate.getFullYear();
      },
      mayusculaPrimeraLetra(titulo) {
        if (!titulo) return titulo // Maneja strings vacíos o nulos
        const primeraLetra = titulo.charAt(0).toUpperCase();
        const restoString = titulo.slice(1).toLowerCase();
        return primeraLetra + restoString;
      },
      // Agregar mas helpers aquí
    },
  })
);

// Motor Vistas
app.set("view engine", ".hbs"); // Establece handlebars como el motor de vistas
app.set("views", path.join(__dirname, "views")); // Establece el directorio raíz de las vistas

// Contenido Estático
app.use(express.static("public"));

// Rutas
app.route("/").get((req, res) => {
    // res.send("Good!!");
  res.redirect("/productos");
});

// Usando router
app.use("/productos", routerProductos);

// Middleware de Manejo de Errores Personalizado
// Debe ser el último middelware agregado y debe tener la firma o signature de cuatro argumentos: (err, req, res, next)
app.use((err, req, res, next) => {
  // Delegar al manipulador de errores por defecto de Express, si los headers de la respuesta ya han sido enviados al cliente.
  if (res.headersSent) {
    console.error(
      chalk.redBright(
        "*** Error capturado por el manipulador de errores por defecto ***"
      )
    );
    return next(err);
  }

  // Determinar el estado y el mensaje
  let statusCode = 500;
  let message = `Error interno del servidor (${statusCode}).`;

  // Si es un NotFoundError o cualquier error con statusCode (ej. 404)
  // Si no tiene statusCode, se mantiene 500 y el mensaje genérico. 
  if (err.statusCode) { 
    statusCode = err.statusCode;
    message = err.message;
  }
       
  // Logear el error en consola
  console.error(chalk.redBright(`*** Error (${statusCode}) capturado por el middleware de errores ***`));
  console.error(chalk.redBright(err));
  
  res.status(statusCode).json({
    error: {
      message: message,
    },
  });
});

// Manejar rutas no capturadas anteriormente
app.all("/{*ruta}", (req, res) => {
  const ruta = `http://localhost:${port}/${req.params.ruta}`;
  res.status(404);
  res.render("error", {
    title: `Error ${res.statusCode}`,
    error: {
      message: `Página ruta "${ruta}", no encontrada`,
    },
    pageScripts: ["scriptNavbar"],
  });
});

// Puerto
const port = 8080;

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});