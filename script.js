// ==========================================
// CONFIGURACIÓN DE ADMIN
// ==========================================
const ADMIN_EMAIL = 'asmx24ngata@inslaferreria.cat';
const ADMIN_PASSWORD = 'nerea0000';
const ADMIN_NAME = 'Administradora Principal';

// Base de datos - SE MANTIENE SIEMPRE
const DB = {
    users: JSON.parse(localStorage.getItem('jovi_users')) || [],
    posts: JSON.parse(localStorage.getItem('jovi_posts')) || [],
    gallery: JSON.parse(localStorage.getItem('jovi_gallery')) || [],
    currentUser: JSON.parse(localStorage.getItem('jovi_currentUser')) || null
};

// Inicializar admin
function initAdmin() {
    const adminExists = DB.users.find(u => u.email === ADMIN_EMAIL);
    if (!adminExists) {
        DB.users.push({
            id: 1,
            nombre: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            role: 'admin',
            fechaRegistro: new Date().toISOString(),
            isAdmin: true
        });
        saveDB();
        console.log('✅ Admin inicializado correctamente');
    }
}

function saveDB() {
    localStorage.setItem('jovi_users', JSON.stringify(DB.users));
    localStorage.setItem('jovi_posts', JSON.stringify(DB.posts));
    localStorage.setItem('jovi_gallery', JSON.stringify(DB.gallery));
    localStorage.setItem('jovi_currentUser', JSON.stringify(DB.currentUser));
}

// Actualizar UI
function updateUI() {
    const userMenu = document.getElementById('userMenu');
    if (DB.currentUser && userMenu) {
        const isAdmin = DB.currentUser.email === ADMIN_EMAIL;
        userMenu.innerHTML = `
            <li style="list-style: none;">
                <span style="background: ${isAdmin ? 'var(--jovi-red)' : 'var(--jovi-green)'}; 
                             color: white; padding: 0.5rem 1rem; border-radius: 20px;">
                    ${isAdmin ? '👑' : '👤'} ${DB.currentUser.nombre}
                </span>
                <button onclick="logout()" class="btn" 
                        style="width: auto; padding: 0.5rem 1rem; margin-left: 0.5rem;">🚪 Salir</button>
            </li>
        `;
    } else if (userMenu) {
        userMenu.innerHTML = '';
    }
}

// Logout - SOLO se borra al hacer clic en "Salir"
function logout() {
    if (confirm('¿Cerrar sesión?')) {
        DB.currentUser = null;
        localStorage.setItem('jovi_currentUser', JSON.stringify(DB.currentUser));
        location.reload();
    }
}

// Subir archivo a galería
function handleFileUpload(event) {
    if (!DB.currentUser) {
        alert('🔐 Inicia sesión primero');
        window.location.href = 'unete.html';
        return;
    }
    
    const file = event.target.files[0];
    if (!file) return;
    
    const msgDiv = document.getElementById('galleryMessage');
    msgDiv.innerHTML = '<div class="success-msg">⏳ Subiendo...</div>';
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const item = {
            id: Date.now(),
            src: e.target.result,
            userId: DB.currentUser.id,
            userName: DB.currentUser.nombre,
            fecha: new Date().toISOString()
        };
        
        DB.gallery.push(item);
        saveDB();
        
        msgDiv.innerHTML = '<div class="success-msg">✅ Imagen subida correctamente</div>';
        renderGallery();
        
        setTimeout(() => msgDiv.innerHTML = '', 3000);
    };
    reader.readAsDataURL(file);
}

// Renderizar galería
function renderGallery() {
    const container = document.getElementById('galleryContainer');
    if (!container) return;
    
    if (DB.gallery.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1; color: #7f8c8d; padding: 2rem;">📸 No hay imágenes aún. ¡Sé el primero en subir!</p>';
        return;
    }
    
    container.innerHTML = DB.gallery.map(item => `
        <div class="gallery-item">
            <img src="${item.src}" alt="${item.userName}">
        </div>
    `).join('');
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', () => {
    initAdmin();
    updateUI();
    renderGallery();
    
    const galleryInput = document.getElementById('galleryFileInput');
    if (galleryInput) {
        galleryInput.addEventListener('change', handleFileUpload);
    }
});