const { Pool } = require('pg');

// Configuramos los datos exactos del usuario y base de datos que creamos en PostgreSQL
const pool = new Pool({
    user: 'admin_galeria',
    host: 'localhost',
    database: 'galeria_db',
    password: 'Seguridad123!',
    port: 5432,
});

// Probamos la conexión para asegurarnos de que funciona al arrancar
pool.connect()
    .then(() => console.log('✅ Conexión a la base de datos PostgreSQL exitosa.'))
    .catch(err => console.error('❌ Error crítico al conectar a la base de datos:', err.stack));

// Exportamos esta conexión para poder usarla en otros archivos (como nuestro server.js)
module.exports = pool;
