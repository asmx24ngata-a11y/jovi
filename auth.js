// ==================== SISTEMA DE AUTENTICACIÓN ====================
// SESIÓN PERMANENTE - Solo se cierra cuando el usuario hace logout manualmente

// Verificar si el usuario está logueado
function isUserLoggedIn() {
    const session = localStorage.getItem('sesionActiva');
    const user = localStorage.getItem('usuarioActual');
    
    if (session && user) {
        // Sesión permanente - no expira nunca
        // Solo se cierra cuando el usuario hace logout manualmente
        return true;
    }
    
    return false;
}

// Iniciar sesión
function login(email, password, rememberMe = true) {
    const usuarios = JSON.parse(localStorage.getItem('registrosUsuarios') || '[]');
    const user = usuarios.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Actualizar datos del usuario
        const userData = {
            id: user.id || 'user_' + Date.now(),
            nombre: user.nombre,
            email: user.email,
            avatar: user.avatar || 'https://i.pravatar.cc/150?img=8',
            username: user.username || '@' + user.nombre.toLowerCase().replace(/ /g, ''),
            telefono: user.telefono || '',
            genero: user.genero || '',
            ubicacion: user.ubicacion || '',
            website: user.website || '',
            bio: user.bio || 'Usuario de Proyecto Jovi',
            password: user.password,
            seguidores: user.seguidores || [],
            siguiendo: user.siguiendo || [],
            publicaciones: user.publicaciones || [],
            guardados: user.guardados || [],
            verificado: user.verificado || false,
            fechaRegistro: user.fecha || new Date().toLocaleDateString('es-ES'),
            ultimoAcceso: new Date().toLocaleDateString('es-ES') + ' ' + new Date().toLocaleTimeString('es-ES'),
            rol: user.rol || 'invitado'
        };
        
        // Guardar usuario actual
        localStorage.setItem('usuarioActual', JSON.stringify(userData));
        
        // Guardar sesión PERMANENTE (sin fecha de expiración)
        const sessionData = {
            email: email,
            timestamp: new Date().getTime(),
            rememberMe: true, // Siempre true para sesión permanente
            device: navigator.userAgent,
            ip: '192.168.1.' + Math.floor(Math.random() * 255),
            permanent: true // Marca de sesión permanente
        };
        
        localStorage.setItem('sesionActiva', JSON.stringify(sessionData));
        
        // Actualizar último acceso en registros
        const userIndex = usuarios.findIndex(u => u.email === email);
        if (userIndex !== -1) {
            usuarios[userIndex].ultimoAcceso = sessionData.timestamp;
            localStorage.setItem('registrosUsuarios', JSON.stringify(usuarios));
        }
        
        // Mostrar notificación
        showNotification(`✅ ¡Bienvenido/a ${userData.nombre}! Sesión permanente activada`, 'success');
        
        // Redirigir después de 1 segundo
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        
        return true;
    } else {
        showNotification('❌ Correo o contraseña incorrectos', 'error');
        return false;
    }
}

// Cerrar sesión (ÚNICA forma de cerrar la sesión)
function logout() {
    localStorage.removeItem('sesionActiva');
    localStorage.removeItem('usuarioActual');
    
    showNotification('👋 Sesión cerrada correctamente', 'success');
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// Registro de usuario
function register(userData) {
    const usuarios = JSON.parse(localStorage.getItem('registrosUsuarios') || '[]');
    
    // Verificar si el email ya existe
    const emailExists = usuarios.some(u => u.email === userData.email);
    if (emailExists) {
        showNotification('❌ Este correo ya está registrado. ¿Quieres <a href="login.html" style="color: white; text-decoration: underline;">iniciar sesión</a>?', 'error');
        return false;
    }
    
    // Verificar si el username ya existe
    const usernameExists = usuarios.some(u => u.username === userData.username);
    if (usernameExists) {
        showNotification('❌ Este nombre de usuario ya existe', 'error');
        return false;
    }
    
    // Crear nuevo usuario
    const now = new Date();
    const newUser = {
        id: 'user_' + Date.now(),
        nombre: userData.nombre,
        email: userData.email,
        password: userData.password,
        telefono: userData.telefono || '',
        username: userData.username || '@' + userData.nombre.toLowerCase().replace(/ /g, ''),
        avatar: 'https://i.pravatar.cc/150?img=' + Math.floor(Math.random() * 70),
        genero: userData.genero || '',
        ubicacion: userData.ubicacion || '',
        website: userData.website || '',
        bio: userData.bio || 'Nuevo usuario de Proyecto Jovi',
        seguidores: [],
        siguiendo: [],
        publicaciones: [],
        guardados: [],
        verificado: false,
        rol: 'invitado',
        fecha: now.toLocaleDateString('es-ES'),
        hora: now.toLocaleTimeString('es-ES'),
        ultimoAcceso: now.getTime(),
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        actividad: 'Registro de usuario'
    };
    
    usuarios.push(newUser);
    localStorage.setItem('registrosUsuarios', JSON.stringify(usuarios));
    
    // Iniciar sesión automáticamente con sesión permanente
    login(userData.email, userData.password, true);
    
    showNotification('✅ Cuenta creada exitosamente. ¡Sesión permanente activada!', 'success');
    
    return true;
}

// Actualizar perfil de usuario
function updateProfile(updates) {
    const currentUser = JSON.parse(localStorage.getItem('usuarioActual'));
    if (!currentUser) {
        showNotification('❌ No hay sesión activa', 'error');
        return false;
    }
    
    // Actualizar datos
    const updatedUser = { ...currentUser, ...updates };
    
    // Guardar en usuario actual
    localStorage.setItem('usuarioActual', JSON.stringify(updatedUser));
    
    // Actualizar en registros
    const usuarios = JSON.parse(localStorage.getItem('registrosUsuarios') || '[]');
    const userIndex = usuarios.findIndex(u => u.email === currentUser.email);
    
    if (userIndex !== -1) {
        usuarios[userIndex] = { ...usuarios[userIndex], ...updates };
        localStorage.setItem('registrosUsuarios', JSON.stringify(usuarios));
    }
    
    showNotification('✅ Perfil actualizado correctamente', 'success');
    return true;
}

// Cambiar contraseña
function changePassword(currentPassword, newPassword) {
    const currentUser = JSON.parse(localStorage.getItem('usuarioActual'));
    if (!currentUser) {
        showNotification('❌ No hay sesión activa', 'error');
        return false;
    }
    
    if (currentUser.password !== currentPassword) {
        showNotification('❌ Contraseña actual incorrecta', 'error');
        return false;
    }
    
    if (newPassword.length < 8) {
        showNotification('❌ La contraseña debe tener al menos 8 caracteres', 'error');
        return false;
    }
    
    // Actualizar contraseña
    currentUser.password = newPassword;
    localStorage.setItem('usuarioActual', JSON.stringify(currentUser));
    
    // Actualizar en registros
    const usuarios = JSON.parse(localStorage.getItem('registrosUsuarios') || '[]');
    const userIndex = usuarios.findIndex(u => u.email === currentUser.email);
    
    if (userIndex !== -1) {
        usuarios[userIndex].password = newPassword;
        localStorage.setItem('registrosUsuarios', JSON.stringify(usuarios));
    }
    
    showNotification('✅ Contraseña cambiada correctamente', 'success');
    return true;
}

// Mostrar notificación
function showNotification(message, type = 'success') {
    // Eliminar notificaciones anteriores
    const existing = document.querySelectorAll('.notificacion');
    existing.forEach(n => n.remove());
    
    const notif = document.createElement('div');
    notif.className = 'notificacion';
    notif.innerHTML = message; // Permitir HTML para enlaces
    notif.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'error' ? '#E74C3C' : '#2ECC71'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 600;
        max-width: 400px;
    `;
    
    document.body.appendChild(notif);
    setTimeout(() => {
        notif.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notif.remove(), 300);
    }, 4000);
}

// Auto-login al cargar cualquier página
window.addEventListener('DOMContentLoaded', () => {
    if (isUserLoggedIn()) {
        console.log('✅ Sesión permanente detectada');
        updateNavbarUserInfo();
    } else {
        console.log('ℹ️ No hay sesión activa');
    }
});

// Actualizar información del usuario en navbar
function updateNavbarUserInfo() {
    const user = JSON.parse(localStorage.getItem('usuarioActual'));
    if (!user) return;
    
    // Actualizar imagen de perfil en navbar
    const navImages = document.querySelectorAll('#navProfileImage, .user-avatar, .profile-avatar');
    navImages.forEach(img => {
        if (img && user.avatar) {
            img.src = user.avatar;
        }
    });
    
    // Actualizar nombre en sidebar
    const sidebarName = document.getElementById('sidebarProfileName');
    const sidebarUsername = document.getElementById('sidebarProfileUsername');
    
    if (sidebarName) sidebarName.textContent = user.nombre;
    if (sidebarUsername) sidebarUsername.textContent = user.username;
}

// Cerrar sesión desde cualquier página
function handleLogout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?\n\nTu sesión permanente se cerrará y tendrás que volver a iniciar sesión.')) {
        logout();
    }
}

// Agregar event listener al botón de salir
document.addEventListener('DOMContentLoaded', () => {
    const logoutButtons = document.querySelectorAll('.btn-salir');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    });
});

// Exportar funciones globales
window.isUserLoggedIn = isUserLoggedIn;
window.login = login;
window.logout = logout;
window.register = register;
window.updateProfile = updateProfile;
window.changePassword = changePassword;
window.showNotification = showNotification;
window.handleLogout = handleLogout;
window.updateNavbarUserInfo = updateNavbarUserInfo;