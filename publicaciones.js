// Base de datos de publicaciones
let publicaciones = JSON.parse(localStorage.getItem('publicacionesJovi')) || [
    {
        id: 1,
        usuario: 'María González',
        avatar: 'https://i.pravatar.cc/150?img=1',
        imagen: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
        descripcion: '¡Hoy aprendimos matemáticas de forma divertida! ✨ #AprendizajeDivertido',
        likes: 24,
        liked: false,
        comentarios: [
            { usuario: 'Carlos', texto: '¡Qué bonito! 😊' },
            { usuario: 'Ana', texto: 'Me encanta esta actividad' }
        ],
        fecha: 'Hace 2 horas',
        compartidos: 3,
        guardado: false
    },
    {
        id: 2,
        usuario: 'Carlos Ruiz',
        avatar: 'https://i.pravatar.cc/150?img=2',
        imagen: 'https://images.unsplash.com/photo-1460518451285-97b6aa326961?w=800',
        descripcion: 'Mi obra de arte del día 🎨️ #ArteYCreatividad',
        likes: 45,
        liked: true,
        comentarios: [
            { usuario: 'María', texto: '¡Increíble talento! 🎨' },
            { usuario: 'Pedro', texto: 'Me gusta mucho' },
            { usuario: 'Laura', texto: '¿Qué técnica usaste?' }
        ],
        fecha: 'Hace 4 horas',
        compartidos: 8,
        guardado: false
    },
    {
        id: 3,
        usuario: 'Ana Martínez',
        avatar: 'https://i.pravatar.cc/150?img=3',
        imagen: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800',
        descripcion: 'Leyendo mi libro favorito 📚✨ #LecturaDiaria',
        likes: 32,
        liked: false,
        comentarios: [
            { usuario: 'Sofía', texto: '¿Cuál es el libro?' }
        ],
        fecha: 'Hace 6 horas',
        compartidos: 5,
        guardado: false
    }
];

let currentUser = JSON.parse(localStorage.getItem('usuarioActual')) || {
    nombre: 'Tu Nombre',
    avatar: 'https://i.pravatar.cc/150?img=8',
    username: '@tuusuario',
    email: 'tu@email.com',
    bio: 'Descripción del perfil'
};

// Cargar publicaciones al iniciar
document.addEventListener('DOMContentLoaded', () => {
    renderPosts();
    loadUserProfile();
});

// Cargar perfil de usuario
function loadUserProfile() {
    const userData = JSON.parse(localStorage.getItem('usuarioActual'));
    if (userData) {
        currentUser = userData;
        document.getElementById('createPostAvatar').src = userData.avatar;
        document.getElementById('navProfileImage').src = userData.avatar;
        document.getElementById('sidebarProfileImage').src = userData.avatar;
        document.getElementById('sidebarProfileName').textContent = userData.nombre;
        document.getElementById('sidebarProfileUsername').textContent = userData.username;
        document.getElementById('modalAvatar').src = userData.avatar;
        document.getElementById('modalProfileName').textContent = userData.nombre;
    }
}

// Renderizar publicaciones
function renderPosts() {
    const feedContainer = document.getElementById('feedPosts');
    
    if (publicaciones.length === 0) {
        feedContainer.innerHTML = `
            <div class="no-posts">
                <i class="fas fa-camera"></i>
                <h3>No hay publicaciones aún</h3>
                <p>Sé el primero en compartir algo</p>
            </div>
        `;
        return;
    }
    
    feedContainer.innerHTML = publicaciones.map(post => `
        <article class="post-card" data-id="${post.id}">
            <div class="post-header">
                <div class="post-user-info">
                    <img src="${post.avatar}" alt="${post.usuario}" class="post-avatar">
                    <div>
                        <h4 class="post-username">${post.usuario}</h4>
                        <span class="post-time">${post.fecha}</span>
                    </div>
                </div>
                <button class="post-options" onclick="showPostOptions(${post.id})">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
            </div>
            
            <div class="post-image-container" onclick="openImageModal('${post.imagen}')">
                <img src="${post.imagen}" alt="Publicación" class="post-image">
            </div>
            
            <div class="post-actions">
                <div class="post-actions-left">
                    <button class="action-btn like-btn ${post.liked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                        <i class="${post.liked ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                    <button class="action-btn comment-btn" onclick="focusComment(${post.id})">
                        <i class="far fa-comment"></i>
                    </button>
                    <button class="action-btn share-btn" onclick="sharePost(${post.id})">
                        <i class="far fa-paper-plane"></i>
                    </button>
                </div>
                <button class="action-btn save-btn ${post.guardado ? 'saved' : ''}" onclick="toggleSave(${post.id})">
                    <i class="${post.guardado ? 'fas' : 'far'} fa-bookmark"></i>
                </button>
            </div>
            
            <div class="post-likes">
                <strong>${post.likes} me gusta</strong>
            </div>
            
            <div class="post-description">
                <strong>${post.usuario}</strong> ${post.descripcion}
            </div>
            
            <div class="post-comments" id="comments-${post.id}">
                ${post.comentarios.slice(0, 2).map(comment => `
                    <div class="comment">
                        <strong>${comment.usuario}:</strong> ${comment.texto}
                    </div>
                `).join('')}
                ${post.comentarios.length > 2 ? `
                    <div class="view-all-comments" onclick="viewAllComments(${post.id})">
                        Ver los ${post.comentarios.length} comentarios
                    </div>
                ` : ''}
            </div>
            
            <div class="post-add-comment">
                <input type="text" 
                       class="comment-input" 
                       id="comment-input-${post.id}"
                       placeholder="Añade un comentario..."
                       onkeypress="handleCommentKeypress(event, ${post.id})">
                <button class="btn-post-comment" onclick="addComment(${post.id})">
                    Publicar
                </button>
            </div>
            
            <div class="post-shares">
                <span>${post.compartidos} compartidos</span>
            </div>
        </article>
    `).join('');
}

// Abrir modal de publicación
function openPostModal() {
    document.getElementById('postModal').style.display = 'flex';
}

// Cerrar modal de publicación
function closePostModal() {
    document.getElementById('postModal').style.display = 'none';
    document.getElementById('postTextarea').value = '';
    document.getElementById('postImagePreview').innerHTML = '';
}

// Previsualizar imagen
function previewImage(input) {
    const preview = document.getElementById('postImagePreview');
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Crear publicación
function createPost() {
    const text = document.getElementById('postTextarea').value;
    const imageInput = document.getElementById('postImageInput');
    
    if (!text.trim() && !imageInput.files[0]) {
        showNotification('❌ Agrega texto o una imagen', 'error');
        return;
    }
    
    const newPost = {
        id: Date.now(),
        usuario: currentUser.nombre,
        avatar: currentUser.avatar,
        imagen: imageInput.files[0] ? URL.createObjectURL(imageInput.files[0]) : 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
        descripcion: text,
        likes: 0,
        liked: false,
        comentarios: [],
        fecha: 'Justo ahora',
        compartidos: 0,
        guardado: false
    };
    
    publicaciones.unshift(newPost);
    localStorage.setItem('publicacionesJovi', JSON.stringify(publicaciones));
    
    closePostModal();
    renderPosts();
    
    showNotification('✅ Publicación creada exitosamente', 'success');
}

// Dar/Quitar like
function toggleLike(postId) {
    const post = publicaciones.find(p => p.id === postId);
    if (post) {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        localStorage.setItem('publicacionesJovi', JSON.stringify(publicaciones));
        renderPosts();
    }
}

// Guardar/Quitar publicación
function toggleSave(postId) {
    const post = publicaciones.find(p => p.id === postId);
    if (post) {
        post.guardado = !post.guardado;
        localStorage.setItem('publicacionesJovi', JSON.stringify(publicaciones));
        renderPosts();
        showNotification(post.guardado ? '🔖 Publicación guardada' : '🔖 Publicación no guardada', 'success');
    }
}

// Añadir comentario
function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    
    if (!text) return;
    
    const post = publicaciones.find(p => p.id === postId);
    if (post) {
        post.comentarios.push({
            usuario: currentUser.nombre,
            texto: text
        });
        localStorage.setItem('publicacionesJovi', JSON.stringify(publicaciones));
        renderPosts();
        showNotification('💬 Comentario añadido', 'success');
    }
}

// Manejar tecla Enter en comentarios
function handleCommentKeypress(event, postId) {
    if (event.key === 'Enter') {
        addComment(postId);
    }
}

// Enfocar input de comentario
function focusComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    if (input) {
        input.focus();
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Compartir publicación
function sharePost(postId) {
    const post = publicaciones.find(p => p.id === postId);
    if (post) {
        post.compartidos++;
        localStorage.setItem('publicacionesJovi', JSON.stringify(publicaciones));
        renderPosts();
        
        if (navigator.share) {
            navigator.share({
                title: 'Publicación de Proyecto Jovi',
                text: post.descripcion,
                url: window.location.href
            }).catch(() => {});
        } else {
            navigator.clipboard.writeText(window.location.href);
            showNotification('🔗 Enlace copiado al portapapeles', 'success');
        }
    }
}

// Ver todos los comentarios
function viewAllComments(postId) {
    const post = publicaciones.find(p => p.id === postId);
    if (post) {
        const allComments = post.comentarios.map(c => `${c.usuario}: ${c.texto}`).join('\n');
        alert(`Todos los comentarios:\n\n${allComments}`);
    }
}

// Mostrar opciones de publicación
function showPostOptions(postId) {
    const choice = prompt(`Opciones:\n1. Editar\n2. Eliminar\n3. Reportar\n\nElige una opción (1-3):`);
    
    if (choice === '2') {
        if (confirm('¿Estás seguro de eliminar esta publicación?')) {
            publicaciones = publicaciones.filter(p => p.id !== postId);
            localStorage.setItem('publicacionesJovi', JSON.stringify(publicaciones));
            renderPosts();
            showNotification('🗑️ Publicación eliminada', 'success');
        }
    }
}

// Abrir modal de imagen
function openImageModal(imageSrc) {
    document.getElementById('modalImageContent').src = imageSrc;
    document.getElementById('imageModal').style.display = 'flex';
}

// Cerrar modal de imagen
function closeImageModal() {
    document.getElementById('imageModal').style.display = 'none';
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
    const postModal = document.getElementById('postModal');
    const imageModal = document.getElementById('imageModal');
    
    if (event.target === postModal) {
        closePostModal();
    }
    if (event.target === imageModal) {
        closeImageModal();
    }
}
// Agregar esta función al final de publicaciones.js

// Cargar usuarios sugeridos en sidebar
function loadSuggestedUsersInSidebar() {
    const container = document.querySelector('.suggestions-card');
    if (!container) return;
    
    const suggestedUsers = [
        { id: 1, nombre: 'Lucía García', username: '@luciagarcia', avatar: 'https://i.pravatar.cc/150?img=9', info: 'Nuevo en Jovi' },
        { id: 2, nombre: 'Miguel Ángel', username: '@miguelangel', avatar: 'https://i.pravatar.cc/150?img=10', info: 'Te sigue' },
        { id: 3, nombre: 'Sofía Martínez', username: '@sofiamartinez', avatar: 'https://i.pravatar.cc/150?img=11', info: 'Popular' }
    ];
    
    container.innerHTML = `
        <h4>Sugerencias para ti</h4>
        ${suggestedUsers.map(user => `
            <div class="suggestion-item">
                <img src="${user.avatar}" alt="${user.nombre}">
                <div class="suggestion-info">
                    <h5>${user.nombre}</h5>
                    <p>${user.info}</p>
                </div>
                <button class="btn-follow" onclick="toggleFollowFromPublicaciones(${user.id})">Seguir</button>
            </div>
        `).join('')}
    `;
}

// Seguir desde publicaciones
function toggleFollowFromPublicaciones(userId) {
    const currentUser = JSON.parse(localStorage.getItem('usuarioActual'));
    const userIndex = currentUser.siguiendo.findIndex(id => id === userId);
    
    if (userIndex === -1) {
        currentUser.siguiendo.push(userId);
        showNotification('✅ Usuario seguido', 'success');
    } else {
        currentUser.siguiendo.splice(userIndex, 1);
        showNotification('🚫 Usuario dejado de seguir', 'success');
    }
    
    localStorage.setItem('usuarioActual', JSON.stringify(currentUser));
    loadSuggestedUsersInSidebar();
}

// Llamar esta función al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    renderPosts();
    loadUserProfile();
    loadSuggestedUsersInSidebar();
});