// Usuario actual
let currentUser = JSON.parse(localStorage.getItem('usuarioActual')) || {
    id: Date.now(),
    nombre: 'Tu Nombre',
    username: '@tuusuario',
    email: 'tu@email.com',
    telefono: '',
    genero: '',
    ubicacion: '',
    website: '',
    bio: 'Descripción del perfil',
    avatar: 'https://i.pravatar.cc/150?img=8',
    password: '12345678',
    seguidores: [],
    siguiendo: [],
    publicaciones: [],
    guardados: [],
    verificado: false,
    fechaRegistro: new Date().toLocaleDateString('es-ES')
};

// Usuarios sugeridos para seguir
const suggestedUsers = [
    { id: 1, nombre: 'María González', username: '@mariagonzalez', avatar: 'https://i.pravatar.cc/150?img=1', seguidores: 1234, verificado: true },
    { id: 2, nombre: 'Carlos Ruiz', username: '@carlosruiz', avatar: 'https://i.pravatar.cc/150?img=2', seguidores: 567, verificado: false },
    { id: 3, nombre: 'Ana Martínez', username: '@anamartinez', avatar: 'https://i.pravatar.cc/150?img=3', seguidores: 890, verificado: true },
    { id: 4, nombre: 'Pedro López', username: '@pedrolopez', avatar: 'https://i.pravatar.cc/150?img=4', seguidores: 345, verificado: false },
    { id: 5, nombre: 'Laura Sánchez', username: '@laurasanchez', avatar: 'https://i.pravatar.cc/150?img=5', seguidores: 2100, verificado: true }
];

// Cargar perfil al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadUserProfile();
    loadUserPosts();
    updateStats();
    loadSuggestedUsers();
});

// Cargar datos del perfil
function loadUserProfile() {
    const userData = JSON.parse(localStorage.getItem('usuarioActual'));
    if (userData) {
        currentUser = userData;
    }
    
    // Actualizar elementos del DOM
    document.getElementById('profilePicture').src = currentUser.avatar;
    document.getElementById('navProfileImage').src = currentUser.avatar;
    document.getElementById('editProfilePicture').src = currentUser.avatar;
    document.getElementById('profileName').textContent = currentUser.nombre;
    document.getElementById('profileUsername').textContent = currentUser.username;
    document.getElementById('profileBioText').textContent = currentUser.bio || 'Sin biografía';
    document.getElementById('profileEmail').textContent = currentUser.email;
    
    // Detalles adicionales
    const genderText = currentUser.genero ? currentUser.genero.charAt(0).toUpperCase() + currentUser.genero.slice(1) : '';
    document.getElementById('profileGender').innerHTML = `<i class="fas fa-venus-mars"></i> ${genderText || 'Género'}`;
    document.getElementById('profileLocation').innerHTML = `<i class="fas fa-map-marker-alt"></i> ${currentUser.ubicacion || 'Ubicación'}`;
    document.getElementById('profileWebsite').innerHTML = `<i class="fas fa-link"></i> ${currentUser.website || 'Sitio web'}`;
    
    // Badge de verificado
    if (currentUser.verificado) {
        document.getElementById('verificationBadge').style.display = 'block';
    }
    
    // Cargar formulario de edición
    document.getElementById('editName').value = currentUser.nombre;
    document.getElementById('editUsername').value = currentUser.username;
    document.getElementById('editEmail').value = currentUser.email;
    document.getElementById('editPhone').value = currentUser.telefono || '';
    document.getElementById('editGender').value = currentUser.genero || '';
    document.getElementById('editLocation').value = currentUser.ubicacion || '';
    document.getElementById('editWebsite').value = currentUser.website || '';
    document.getElementById('editBio').value = currentUser.bio || '';
}

// Actualizar foto de perfil
function updateProfilePicture(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentUser.avatar = e.target.result;
            document.getElementById('profilePicture').src = e.target.result;
            document.getElementById('navProfileImage').src = e.target.result;
            document.getElementById('editProfilePicture').src = e.target.result;
            saveUserProfile();
            showNotification('✅ Foto de perfil actualizada', 'success');
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Previsualizar foto en edición
function previewEditPicture(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('editProfilePicture').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Abrir modal de edición
function openEditModal() {
    document.getElementById('editProfileModal').style.display = 'flex';
}

// Cerrar modal de edición
function closeEditModal() {
    document.getElementById('editProfileModal').style.display = 'none';
    // Recargar foto original
    document.getElementById('editProfilePicture').src = currentUser.avatar;
}

// Guardar cambios del perfil
document.getElementById('editProfileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newPassword = document.getElementById('editNewPassword').value;
    const confirmPassword = document.getElementById('editConfirmPassword').value;
    const currentPassword = document.getElementById('editCurrentPassword').value;
    
    // Validar contraseña si se está cambiando
    if (newPassword || confirmPassword) {
        if (currentPassword !== currentUser.password) {
            showNotification('❌ Contraseña actual incorrecta', 'error');
            return;
        }
        
        if (newPassword !== confirmPassword) {
            showNotification('❌ Las nuevas contraseñas no coinciden', 'error');
            return;
        }
        
        if (newPassword.length < 8) {
            showNotification('❌ La contraseña debe tener al menos 8 caracteres', 'error');
            return;
        }
        
        currentUser.password = newPassword;
    }
    
    // Actualizar datos del usuario
    currentUser.nombre = document.getElementById('editName').value;
    currentUser.username = document.getElementById('editUsername').value;
    currentUser.email = document.getElementById('editEmail').value;
    currentUser.telefono = document.getElementById('editPhone').value;
    currentUser.genero = document.getElementById('editGender').value;
    currentUser.ubicacion = document.getElementById('editLocation').value;
    currentUser.website = document.getElementById('editWebsite').value;
    currentUser.bio = document.getElementById('editBio').value;
    
    // Actualizar foto si se cambió
    const editPictureInput = document.getElementById('editProfilePictureInput');
    if (editPictureInput.files && editPictureInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            currentUser.avatar = e.target.result;
            finishSaveProfile();
        };
        reader.readAsDataURL(editPictureInput.files[0]);
    } else {
        finishSaveProfile();
    }
});

// Finalizar guardado del perfil
function finishSaveProfile() {
    // Guardar en localStorage
    saveUserProfile();
    
    // Actualizar en todas las publicaciones del usuario
    updatePostsUserInfo();
    
    // Actualizar UI
    loadUserProfile();
    closeEditModal();
    
    showNotification('✅ Perfil actualizado correctamente', 'success');
}

// Guardar perfil en localStorage
function saveUserProfile() {
    localStorage.setItem('usuarioActual', JSON.stringify(currentUser));
    
    // También actualizar en la lista de usuarios registrados
    const usuarios = JSON.parse(localStorage.getItem('registrosUsuarios') || '[]');
    const index = usuarios.findIndex(u => u.email === currentUser.email);
    if (index !== -1) {
        usuarios[index] = {
            ...usuarios[index],
            nombre: currentUser.nombre,
            avatar: currentUser.avatar,
            username: currentUser.username
        };
        localStorage.setItem('registrosUsuarios', JSON.stringify(usuarios));
    }
}

// Actualizar información en publicaciones
function updatePostsUserInfo() {
    const publicaciones = JSON.parse(localStorage.getItem('publicacionesJovi') || '[]');
    const updatedPosts = publicaciones.map(post => {
        if (post.usuario === currentUser.nombre || post.avatar === currentUser.avatar) {
            return {
                ...post,
                usuario: currentUser.nombre,
                avatar: currentUser.avatar
            };
        }
        return post;
    });
    localStorage.setItem('publicacionesJovi', JSON.stringify(updatedPosts));
}

// Actualizar estadísticas
function updateStats() {
    const publicaciones = JSON.parse(localStorage.getItem('publicacionesJovi') || '[]');
    const userPosts = publicaciones.filter(p => p.usuario === currentUser.nombre);
    
    document.getElementById('postsCount').textContent = userPosts.length;
    document.getElementById('followersCount').textContent = currentUser.seguidores.length;
    document.getElementById('followingCount').textContent = currentUser.siguiendo.length;
}

// Cargar publicaciones del usuario
function loadUserPosts() {
    const publicaciones = JSON.parse(localStorage.getItem('publicacionesJovi') || '[]');
    const userPosts = publicaciones.filter(p => p.usuario === currentUser.nombre);
    const gridContainer = document.getElementById('profilePostsGrid');
    
    if (userPosts.length === 0) {
        gridContainer.innerHTML = `
            <div class="no-posts-profile">
                <i class="fas fa-camera"></i>
                <h3>Sin publicaciones</h3>
                <p>Cuando compartas algo, aparecerá aquí</p>
            </div>
        `;
        return;
    }
    
    gridContainer.innerHTML = `
        <div class="profile-posts-grid">
            ${userPosts.map(post => `
                <div class="profile-post-item" onclick="openPostPreview(${post.id})">
                    <img src="${post.imagen}" alt="Publicación">
                    <div class="post-overlay">
                        <div class="post-stats">
                            <span><i class="fas fa-heart"></i> ${post.likes}</span>
                            <span><i class="fas fa-comment"></i> ${post.comentarios.length}</span>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Cambiar entre pestañas
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.closest('.tab-btn').classList.add('active');
    
    const gridContainer = document.getElementById('profilePostsGrid');
    
    if (tab === 'posts') {
        loadUserPosts();
    } else if (tab === 'saved') {
        loadSavedPosts();
    } else if (tab === 'tagged') {
        gridContainer.innerHTML = `
            <div class="no-posts-profile">
                <i class="fas fa-user-tag"></i>
                <h3>Sin etiquetas</h3>
                <p>Cuando te etiqueten en publicaciones, aparecerán aquí</p>
            </div>
        `;
    }
}

// Cargar publicaciones guardadas
function loadSavedPosts() {
    const publicaciones = JSON.parse(localStorage.getItem('publicacionesJovi') || '[]');
    const savedPosts = publicaciones.filter(p => p.guardado);
    const gridContainer = document.getElementById('profilePostsGrid');
    
    if (savedPosts.length === 0) {
        gridContainer.innerHTML = `
            <div class="no-posts-profile">
                <i class="fas fa-bookmark"></i>
                <h3>Sin guardados</h3>
                <p>Guarda publicaciones para verlas aquí</p>
            </div>
        `;
        return;
    }
    
    gridContainer.innerHTML = `
        <div class="profile-posts-grid">
            ${savedPosts.map(post => `
                <div class="profile-post-item" onclick="openPostPreview(${post.id})">
                    <img src="${post.imagen}" alt="Publicación">
                </div>
            `).join('')}
        </div>
    `;
}

// Seguir/Dejar de seguir usuario
function toggleFollow(userId) {
    const userIndex = currentUser.siguiendo.findIndex(id => id === userId);
    
    if (userIndex === -1) {
        // Seguir
        currentUser.siguiendo.push(userId);
        showNotification('✅ Usuario seguido', 'success');
    } else {
        // Dejar de seguir
        currentUser.siguiendo.splice(userIndex, 1);
        showNotification('🚫 Usuario dejado de seguir', 'success');
    }
    
    saveUserProfile();
    updateStats();
    loadSuggestedUsers();
}

// Cargar usuarios sugeridos
function loadSuggestedUsers() {
    const container = document.getElementById('suggestedUsersList');
    if (!container) return;
    
    container.innerHTML = suggestedUsers.map(user => `
        <div class="suggested-user-item">
            <img src="${user.avatar}" alt="${user.nombre}">
            <div class="suggested-user-info">
                <h5>
                    ${user.nombre}
                    ${user.verificado ? '<i class="fas fa-check-circle verified"></i>' : ''}
                </h5>
                <p>${user.username} • ${user.seguidores} seguidores</p>
            </div>
            <button class="btn-follow-suggested" onclick="toggleFollow(${user.id})">
                Seguir
            </button>
        </div>
    `).join('');
}

// Mostrar seguidores
function showFollowers() {
    document.getElementById('followersModalTitle').textContent = 'Seguidores';
    const list = document.getElementById('followersList');
    
    if (currentUser.seguidores.length === 0) {
        list.innerHTML = '<p class="no-data">Aún no tienes seguidores</p>';
    } else {
        list.innerHTML = currentUser.seguidores.map(follower => `
            <div class="follower-item">
                <img src="${follower.avatar || 'https://i.pravatar.cc/150'}" alt="${follower.nombre}">
                <div class="follower-info">
                    <h5>${follower.nombre}</h5>
                    <p>${follower.username || '@usuario'}</p>
                </div>
            </div>
        `).join('');
    }
    
    document.getElementById('followersModal').style.display = 'flex';
}

// Mostrar seguidos
function showFollowing() {
    document.getElementById('followersModalTitle').textContent = 'Seguidos';
    const list = document.getElementById('followersList');
    
    if (currentUser.siguiendo.length === 0) {
        list.innerHTML = '<p class="no-data">No sigues a nadie aún</p>';
    } else {
        list.innerHTML = suggestedUsers
            .filter(user => currentUser.siguiendo.includes(user.id))
            .map(following => `
                <div class="follower-item">
                    <img src="${following.avatar}" alt="${following.nombre}">
                    <div class="follower-info">
                        <h5>${following.nombre}</h5>
                        <p>${following.username}</p>
                    </div>
                    <button class="btn-unfollow" onclick="toggleFollow(${following.id})">
                        Siguiendo
                    </button>
                </div>
            `).join('');
    }
    
    document.getElementById('followersModal').style.display = 'flex';
}

// Cerrar modal de seguidores
function closeFollowersModal() {
    document.getElementById('followersModal').style.display = 'none';
}

// Cerrar modal de sugeridos
function closeSuggestedModal() {
    document.getElementById('suggestedUsersModal').style.display = 'none';
}

// Compartir perfil
function shareProfile() {
    const shareData = {
        title: `Perfil de ${currentUser.nombre}`,
        text: `Mira el perfil de ${currentUser.nombre} en Proyecto Jovi`,
        url: window.location.href
    };
    
    if (navigator.share) {
        navigator.share(shareData).catch(() => {});
    } else {
        navigator.clipboard.writeText(window.location.href);
        showNotification('🔗 Enlace del perfil copiado', 'success');
    }
}

// Mostrar publicaciones
function showMyPosts() {
    switchTab('posts');
    document.querySelector('.tab-btn.active').click();
}

// Abrir previsualización de publicación
function openPostPreview(postId) {
    const publicaciones = JSON.parse(localStorage.getItem('publicacionesJovi') || '[]');
    const post = publicaciones.find(p => p.id === postId);
    
    if (post) {
        // Aquí podrías abrir un modal con la publicación completa
        showNotification('📷 Vista previa de publicación', 'success');
    }
}

// Mostrar notificación
function showNotification(message, type = 'success') {
    const notif = document.createElement('div');
    notif.className = 'notificacion';
    notif.textContent = message;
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
    `;
    
    document.body.appendChild(notif);
    setTimeout(() => {
        notif.remove();
    }, 3000);
}

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    const editModal = document.getElementById('editProfileModal');
    const followersModal = document.getElementById('followersModal');
    const suggestedModal = document.getElementById('suggestedUsersModal');
    
    if (event.target === editModal) {
        closeEditModal();
    }
    if (event.target === followersModal) {
        closeFollowersModal();
    }
    if (event.target === suggestedModal) {
        closeSuggestedModal();
    }
}

// Exportar para usar en otras páginas
window.currentUser = currentUser;
window.toggleFollow = toggleFollow;
window.saveUserProfile = saveUserProfile;