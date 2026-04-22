const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Configuración para que el servidor entregue los archivos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Configuración para que las imágenes subidas sean accesibles desde el navegador
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Middleware para poder leer datos en formato JSON desde el frontend
app.use(express.json());

// Ruta de prueba para verificar que el servidor responde
app.get('/api/estado', (req, res) => {
    res.json({ mensaje: '¡El backend está funcionando perfectamente!' });
});

// Arrancar el servidor
app.listen(PORT, () => {
    console.log(`Servidor de la galería corriendo en http://localhost:${PORT}`);
});
