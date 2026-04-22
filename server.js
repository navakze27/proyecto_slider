const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const multer = require('multer');
const fs = require('fs'); // ¡NUEVO! Librería nativa para interactuar con el disco duro
const pool = require('./db');

const app = express();
const PORT = 3000;

// Configuración de la sesión
app.use(session({
    secret: 'ClaveSuperSecretaGaleria2026',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Middlewares
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.json());

// Configuración de Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- RUTA 1: LOGIN ---
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM usuarios WHERE username = $1', [username]);
        if (result.rows.length === 0) return res.status(401).json({ error: 'Usuario incorrecto' });

        const usuarioDB = result.rows[0];
        const contrasenaValida = await bcrypt.compare(password, usuarioDB.password_hash);
        if (!contrasenaValida) return res.status(401).json({ error: 'Contraseña incorrecta' });

        req.session.userId = usuarioDB.id;
        req.session.username = usuarioDB.username;
        res.json({ mensaje: 'Login exitoso' });
    } catch (error) {
        console.error('Error login:', error);
        res.status(500).json({ error: 'Error interno' });
    }
});

// --- RUTA 2: SUBIR IMAGEN ---
app.post('/api/upload', upload.single('imagen'), async (req, res) => {
    if (!req.session.userId) return res.status(403).json({ error: 'Acceso denegado.' });
    try {
        const titulo = req.body.titulo;
        const ruta_imagen = '/uploads/' + req.file.filename;
        await pool.query('INSERT INTO imagenes (titulo, ruta_imagen) VALUES ($1, $2)', [titulo, ruta_imagen]);
        res.json({ mensaje: '✅ Imagen guardada correctamente.' });
    } catch (error) {
        console.error('❌ Error al subir imagen:', error);
        res.status(500).json({ error: 'Error interno al guardar la imagen.' });
    }
});

// --- RUTA 3: OBTENER IMÁGENES ---
app.get('/api/imagenes', async (req, res) => {
    if (!req.session.userId) return res.status(403).json({ error: 'Acceso denegado.' });
    try {
        const result = await pool.query('SELECT * FROM imagenes ORDER BY fecha_subida DESC');
        res.json(result.rows);
    } catch (error) {
        console.error('❌ Error al consultar DB:', error);
        res.status(500).json({ error: 'Error al cargar la galería.' });
    }
});

// --- RUTA 4: ELIMINAR IMAGEN (¡NUEVA!) ---
app.delete('/api/imagenes/:id', async (req, res) => {
    // Seguridad: Verificamos que el atacante no intente borrar sin sesión
    if (!req.session.userId) return res.status(403).json({ error: 'Acceso denegado.' });
    
    const imageId = req.params.id;

    try {
        // 1. Buscamos la ruta de la imagen en PostgreSQL
        const result = await pool.query('SELECT ruta_imagen FROM imagenes WHERE id = $1', [imageId]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Imagen no encontrada.' });

        const rutaRelativa = result.rows[0].ruta_imagen;
        const rutaAbsoluta = path.join(__dirname, rutaRelativa); // Construimos la ruta en tu disco de Linux

        // 2. Borramos el archivo físico usando fs (si existe en la carpeta)
        if (fs.existsSync(rutaAbsoluta)) {
            fs.unlinkSync(rutaAbsoluta);
        }

        // 3. Borramos el registro de la base de datos
        await pool.query('DELETE FROM imagenes WHERE id = $1', [imageId]);

        res.json({ mensaje: 'Imagen y archivo físico eliminados de forma segura.' });
    } catch (error) {
        console.error('❌ Error al eliminar la imagen:', error);
        res.status(500).json({ error: 'Error interno al eliminar.' });
    }
});

// Arrancar el servidor
app.listen(PORT, () => {
    console.log(`✅ Servidor backend encendido en http://localhost:${PORT}`);
});
