const bcrypt = require('bcrypt');
const pool = require('./db'); // Importamos la conexión a tu base de datos

async function generarAdmin() {
    const usuario = 'admin';
    const contrasenaPlana = 'SuperSeguro2026*'; // Esta será tu contraseña de acceso
    const saltRounds = 10; // Nivel de complejidad del algoritmo de encriptación

    try {
        console.log('Generando hash de seguridad para la contraseña...');
        const hash = await bcrypt.hash(contrasenaPlana, saltRounds);
        
        // Ejecutamos la consulta SQL para insertar el usuario
        await pool.query(
            'INSERT INTO usuarios (username, password_hash) VALUES ($1, $2)',
            [usuario, hash]
        );
        
        console.log(`✅ ¡Éxito! Usuario '${usuario}' creado en la base de datos de forma segura.`);
    } catch (error) {
        console.error('❌ Error al crear el usuario. Es posible que ya exista:', error.message);
    } finally {
        // Cerramos la conexión para que el script termine correctamente
        pool.end(); 
    }
}

generarAdmin();
