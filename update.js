const fs = require("fs");
const path = require("path");

// Ruta específica del archivo index.html
const indexFilePath = path.join(__dirname, "dist", "dazzle_client", "browser", "index.html");

// Función principal
const addQueryStrings = async () => {
  try {
    // Verifica si el archivo index.html existe
    if (!fs.existsSync(indexFilePath)) {
      console.error(`No se encontró el archivo index.html en la ruta: ${indexFilePath}`);
      process.exit(1);
    }

    // Leer el contenido del archivo
    const fileContent = fs.readFileSync(indexFilePath, "utf8");

    // Pedir al usuario la versión como argumento
    const version = process.argv[2] || "1.0.0"; // Si no se proporciona, usa "1.0.0" como predeterminado

    // Modificar las líneas que contienen src="...js" o href="...js"
    const updatedContent = fileContent.replace(
        /(src|href)="([^"]+\.js)"/g, // Busca atributos src o href que terminan en `.js`
        (match, attr, file) => `${attr}="${file}?v=${version}"` // Agrega el query string al final
    );

    // Sobrescribir el archivo con los cambios
    fs.writeFileSync(indexFilePath, updatedContent, "utf8");

    console.log(`Se han agregado los query strings con la versión: ${version} a todas las referencias .js en ${indexFilePath}`);
  } catch (error) {
    console.error("Ocurrió un error:", error);
  }
};

// Ejecutar la función
addQueryStrings();
