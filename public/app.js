// --- REFERENCIAS AL DOM ---
const authSection = document.getElementById('auth-section');
const gallerySection = document.getElementById('gallery-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authTitle = document.getElementById('auth-title');
const authMessage = document.getElementById('auth-message');

// Enlaces para alternar formularios
const goToRegister = document.getElementById('go-to-register');
const goToLogin = document.getElementById('go-to-login');

// --- LÓGICA DE NAVEGACIÓN ENTRE LOGIN Y REGISTRO ---
goToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    authTitle.textContent = 'Crear Nueva Cuenta';
    authMessage.style.display = 'none';
});

goToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
    authTitle.textContent = 'Acceso Restringido';
    authMessage.style.display = 'none';
});

// --- FUNCIÓN: CARGAR GALERÍA ---
async function cargarGaleria() {
    try {
        const response = await fetch('/api/imagenes');
        if (!response.ok) throw new Error('No autorizado');
        const imagenes = await response.json();
        
        const carouselInner = document.getElementById('carousel-inner-content');
        const adminList = document.getElementById('admin-image-list');
        carouselInner.innerHTML = '';
        adminList.innerHTML = '';

        if (imagenes.length === 0) {
            carouselInner.innerHTML = '<div class="text-center text-white mt-5"><h4>No hay imágenes.</h4></div>';
            return;
        }

        imagenes.forEach((img, index) => {
            const activeClass = index === 0 ? 'active' : ''; 
            carouselInner.innerHTML += `
                <div class="carousel-item ${activeClass}">
                    <img src="${img.ruta_imagen}" class="d-block w-100" alt="${img.titulo}">
                    <div class="carousel-caption d-none d-md-block"><h5>${img.titulo}</h5></div>
                </div>`;
            adminList.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    ${img.titulo}
                    <button class="btn btn-sm btn-danger" onclick="eliminarImagen(${img.id})">Eliminar</button>
                </li>`;
        });
    } catch (error) { console.error('Error:', error); }
}

// --- EVENTO: LOGIN ---
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const usernameVal = document.getElementById('username').value;
    const passwordVal = document.getElementById('password').value;

    const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameVal, password: passwordVal })
    });
    const data = await response.json();

    if (response.ok) {
        authSection.style.display = 'none';
        gallerySection.style.display = 'block';
        cargarGaleria();
    } else {
        authMessage.textContent = data.error;
        authMessage.className = 'mt-3 text-center text-danger';
        authMessage.style.display = 'block';
    }
});

// --- EVENTO: REGISTRO (¡NUEVO!) ---
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const usernameVal = document.getElementById('reg-username').value;
    const passwordVal = document.getElementById('reg-password').value;

    try {
        const response = await fetch('/api/registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: usernameVal, password: passwordVal })
        });
        const data = await response.json();

        if (response.ok) {
            authMessage.textContent = data.mensaje;
            authMessage.className = 'mt-3 text-center text-success';
            authMessage.style.display = 'block';
            registerForm.reset();
            // Después de 2 segundos, lo regresamos al login para que entre
            setTimeout(() => goToLogin.click(), 2000);
        } else {
            authMessage.textContent = data.error;
            authMessage.className = 'mt-3 text-center text-danger';
            authMessage.style.display = 'block';
        }
    } catch (error) {
        authMessage.textContent = 'Error de conexión.';
        authMessage.style.display = 'block';
    }
});

// --- RESTO DE FUNCIONES (SUBIR, ELIMINAR, LOGOUT) ---
document.getElementById('upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('titulo', document.getElementById('img-title').value);
    formData.append('imagen', document.getElementById('img-file').files[0]);
    const response = await fetch('/api/upload', { method: 'POST', body: formData });
    if (response.ok) { document.getElementById('upload-form').reset(); cargarGaleria(); }
});

async function eliminarImagen(id) {
    if (!confirm('¿Eliminar imagen?')) return;
    const response = await fetch(`/api/imagenes/${id}`, { method: 'DELETE' });
    if (response.ok) cargarGaleria();
}

document.getElementById('btn-logout').addEventListener('click', () => window.location.reload());
