// Referencias a los elementos del DOM (HTML)
const loginSection = document.getElementById('login-section');
const gallerySection = document.getElementById('gallery-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const uploadForm = document.getElementById('upload-form');
const carouselInner = document.getElementById('carousel-inner-content');
const adminList = document.getElementById('admin-image-list');
const btnLogout = document.getElementById('btn-logout');

// --- FUNCIÓN PRINCIPAL: OBTENER Y DIBUJAR LA GALERÍA ---
async function cargarGaleria() {
    try {
        // Hacemos la petición AJAX a nuestro backend
        const response = await fetch('/api/imagenes');
        if (!response.ok) throw new Error('No autorizado');
        
        const imagenes = await response.json();
        
        // Vaciamos los contenedores de HTML antes de rellenarlos (para que no se dupliquen)
        carouselInner.innerHTML = '';
        adminList.innerHTML = '';

        if (imagenes.length === 0) {
            carouselInner.innerHTML = '<div class="text-center text-white mt-5"><h4>No hay imágenes. ¡Sube la primera!</h4></div>';
            return;
        }

        // Recorremos cada imagen que llegó desde PostgreSQL
        imagenes.forEach((img, index) => {
            // 1. Inyectamos la imagen en el Slider de Bootstrap
            // La clase 'active' es obligatoria en Bootstrap para la primera imagen del carrusel
            const activeClass = index === 0 ? 'active' : ''; 
            carouselInner.innerHTML += `
                <div class="carousel-item ${activeClass}">
                    <img src="${img.ruta_imagen}" class="d-block w-100" alt="${img.titulo}">
                    <div class="carousel-caption d-none d-md-block">
                        <h5>${img.titulo}</h5>
                    </div>
                </div>
            `;

            // 2. Inyectamos la imagen en la lista del panel de administrador
            adminList.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    ${img.titulo}
                    <button class="btn btn-sm btn-danger" onclick="eliminarImagen(${img.id})">Eliminar</button>
                </li>
            `;
        });
    } catch (error) {
        console.error('Error cargando imágenes:', error);
    }
}

// --- EVENTO: INICIAR SESIÓN ---
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const usernameVal = document.getElementById('username').value;
    const passwordVal = document.getElementById('password').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: usernameVal, password: passwordVal })
        });
        const data = await response.json();

        if (response.ok) {
            loginSection.style.display = 'none';
            gallerySection.style.display = 'block';
            loginError.style.display = 'none';
            
            // ¡NUEVO! Al iniciar sesión exitosamente, cargamos el slider
            cargarGaleria(); 
        } else {
            loginError.textContent = data.error;
            loginError.style.display = 'block';
        }
    } catch (error) {
        loginError.textContent = 'Error de conexión con el servidor.';
        loginError.style.display = 'block';
    }
});

// --- EVENTO: SUBIR IMAGEN ---
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('img-title');
    const fileInput = document.getElementById('img-file');

    const formData = new FormData();
    formData.append('titulo', titleInput.value);
    formData.append('imagen', fileInput.files[0]);

    try {
        const response = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await response.json();

        if (response.ok) {
            uploadForm.reset();
            // ¡NUEVO! Al subir una imagen, actualizamos el slider automáticamente (sin recargar la página)
            cargarGaleria(); 
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        alert('Error de conexión al intentar subir la imagen.');
    }
});

// --- EVENTO: CERRAR SESIÓN ---
btnLogout.addEventListener('click', () => {
    // Truco rápido de frontend: Recargamos la pestaña para resetear todo a la pantalla de login
    window.location.reload(); 
});

// --- EVENTO: ELIMINAR IMAGEN ---
// Esta función es llamada directamente por el botón "Eliminar" en el panel de control
async function eliminarImagen(id) {
    // UX y Seguridad: Siempre pedimos confirmación antes de una acción destructiva
    const confirmar = confirm('⚠️ ¿Estás completamente seguro de que deseas eliminar esta imagen? Se borrará de la base de datos y del disco duro de Kali Linux.');
    
    if (!confirmar) return; // Si el usuario cancela, detenemos la función aquí

    try {
        // Hacemos la petición AJAX indicando explícitamente el método DELETE y el ID en la URL
        const response = await fetch(`/api/imagenes/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            // Éxito: Notificamos al usuario y recargamos la galería al instante
            alert('✅ ' + data.mensaje);
            cargarGaleria(); 
        } else {
            alert('❌ Error al eliminar: ' + data.error);
        }
    } catch (error) {
        console.error('Error de red al intentar eliminar la imagen:', error);
        alert('Error de conexión con el servidor al intentar eliminar.');
    }
}
