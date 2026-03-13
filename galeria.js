// Usuario actual
let currentUser = JSON.parse(localStorage.getItem('usuarioActual')) || {
    id: 'user_' + Date.now(),
    nombre: 'Usuario',
    email: 'usuario@email.com',
    avatar: 'https://i.pravatar.cc/150?img=8'
};

// Galería privada del usuario
let privateGallery = {
    images: [],
    albums: []
};

// Variables globales
let currentImageId = null;
let selectedImages = [];
let selectedAlbumIcon = '📁';
let currentFilter = 'all';

// Cargar galería al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadCurrentUser();
    loadPrivateGallery();
    updateGalleryStats();
    loadAlbums();
    loadImages();
    updateNavProfile();
    initializeEventListeners();
});

// Inicializar event listeners
function initializeEventListeners() {
    // Cerrar modales con tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
}

// Cargar usuario actual
function loadCurrentUser() {
    const user = JSON.parse(localStorage.getItem('usuarioActual'));
    if (user) {
        currentUser = user;
        console.log('✅ Usuario cargado:', currentUser.email);
    } else {
        console.warn('⚠️ No hay usuario registrado, usando usuario por defecto');
    }
}

// Cargar galería privada del usuario
function loadPrivateGallery() {
    const galleryKey = `galeriaPrivada_${currentUser.email}`;
    const savedGallery = localStorage.getItem(galleryKey);
    
    if (savedGallery) {
        privateGallery = JSON.parse(savedGallery);
        console.log('✅ Galería cargada:', privateGallery.images.length, 'imágenes');
    } else {
        // Inicializar galería vacía con álbum general
        privateGallery = {
            images: [],
            albums: [
                {
                    id: 'album_general',
                    nombre: 'General',
                    icono: '📁',
                    descripcion: 'Imágenes sin clasificar',
                    fechaCreacion: new Date().toLocaleDateString('es-ES'),
                    imagenCount: 0,
                    privado: true
                }
            ]
        };
        savePrivateGallery();
        console.log('✅ Nueva galería creada');
    }
}

// Guardar galería privada
function savePrivateGallery() {
    const galleryKey = `galeriaPrivada_${currentUser.email}`;
    localStorage.setItem(galleryKey, JSON.stringify(privateGallery));
    updateGalleryStats();
    updateAlbumCounts();
}

// Actualizar contadores de álbumes
function updateAlbumCounts() {
    privateGallery.albums.forEach(album => {
        if (album.id !== 'album_general') {
            album.imagenCount = privateGallery.images.filter(img => img.albumId === album.id).length;
        } else {
            album.imagenCount = privateGallery.images.filter(img => img.albumId === 'album_general').length;
        }
    });
}

// Actualizar foto de perfil en navbar
function updateNavProfile() {
    const navImage = document.getElementById('navProfileImage');
    if (navImage && currentUser.avatar) {
        navImage.src = currentUser.avatar;
    }
}

// Actualizar estadísticas
function updateGalleryStats() {
    const totalImages = privateGallery.images.length;
    const totalAlbums = privateGallery.albums.length;
    const storageUsed = calculateStorageUsed();
    
    const imagesEl = document.getElementById('totalImages');
    const albumsEl = document.getElementById('totalAlbums');
    const storageEl = document.getElementById('storageUsed');
    
    if (imagesEl) imagesEl.textContent = totalImages;
    if (albumsEl) albumsEl.textContent = totalAlbums;
    if (storageEl) storageEl.textContent = storageUsed;
}

// Calcular espacio usado
function calculateStorageUsed() {
    const totalSize = privateGallery.images.reduce((total, img) => {
        return total + (img.size || 0);
    }, 0);
    
    const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
    const sizeInKB = (totalSize / 1024).toFixed(1);
    
    return totalSize > 1024 * 1024 ? `${sizeInMB} MB` : `${sizeInKB} KB`;
}

// ==================== SUBIR IMÁGENES ====================

// Abrir modal de subida
function openUploadModal() {
    document.getElementById('uploadModal').style.display = 'flex';
    loadAlbumSelect();
    document.getElementById('imageDescription').value = '';
    document.getElementById('markAsFavorite').checked = false;
    selectedImages = [];
    document.getElementById('uploadPreview').innerHTML = '';
}

// Cerrar modal de subida
function closeUploadModal() {
    document.getElementById('uploadModal').style.display = 'none';
    document.getElementById('uploadPreview').innerHTML = '';
    document.getElementById('imageInput').value = '';
    selectedImages = [];
}

// Cargar select de álbumes
function loadAlbumSelect() {
    const select = document.getElementById('albumSelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">📁 Sin álbum (General)</option>';
    
    privateGallery.albums.forEach(album => {
        if (album.id !== 'album_general') {
            select.innerHTML += `
                <option value="${album.id}">${album.icono} ${album.nombre} (${album.imagenCount || 0} imágenes)</option>
            `;
        }
    });
}

// Manejar selección de archivos
function handleFileSelect(event) {
    const files = event.target.files;
    const preview = document.getElementById('uploadPreview');
    
    if (!preview) return;
    
    preview.innerHTML = '';
    
    if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            // Validar que sea imagen
            if (!file.type.startsWith('image/')) {
                showNotification('❌ Solo se permiten imágenes (JPG, PNG, GIF)', 'error');
                continue;
            }
            
            // Validar tamaño (máx 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showNotification('❌ La imagen no puede superar 5MB', 'error');
                continue;
            }
            
            selectedImages.push(file);
            
            const reader = new FileReader();
            reader.onload = function(e) {
                const previewItem = document.createElement('div');
                previewItem.className = 'upload-preview-item';
                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="Preview">
                    <div class="preview-item-info">
                        <span>${file.name}</span>
                        <span>${(file.size / 1024).toFixed(1)} KB</span>
                    </div>
                    <button class="remove-preview" onclick="removePreview(${selectedImages.indexOf(file)})">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                preview.appendChild(previewItem);
            };
            reader.readAsDataURL(file);
        }
        
        showNotification(`✅ ${selectedImages.length} imagen(es) seleccionada(s)`, 'success');
    }
}

// Eliminar previsualización
function removePreview(index) {
    selectedImages.splice(index, 1);
    const preview = document.getElementById('uploadPreview');
    preview.innerHTML = '';
    
    selectedImages.forEach((file, i) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewItem = document.createElement('div');
            previewItem.className = 'upload-preview-item';
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <div class="preview-item-info">
                    <span>${file.name}</span>
                    <span>${(file.size / 1024).toFixed(1)} KB</span>
                </div>
                <button class="remove-preview" onclick="removePreview(${i})">
                    <i class="fas fa-times"></i>
                </button>
            `;
            preview.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });
}

// Confirmar subida
function confirmUpload() {
    if (selectedImages.length === 0) {
        showNotification('❌ Selecciona al menos una imagen', 'error');
        return;
    }
    
    const albumId = document.getElementById('albumSelect').value;
    const description = document.getElementById('imageDescription').value;
    const isFavorite = document.getElementById('markAsFavorite').checked;
    
    let uploadedCount = 0;
    
    selectedImages.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const now = new Date();
            const newImage = {
                id: 'img_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                url: e.target.result,
                nombre: file.name,
                descripcion: description,
                albumId: albumId || 'album_general',
                favorito: isFavorite,
                fecha: now.toLocaleDateString('es-ES'),
                hora: now.toLocaleTimeString('es-ES'),
                timestamp: now.getTime(),
                size: file.size,
                tipo: file.type,
                privado: true,
                width: 0,
                height: 0
            };
            
            // Obtener dimensiones de la imagen
            const img = new Image();
            img.onload = function() {
                newImage.width = this.width;
                newImage.height = this.height;
            };
            img.src = e.target.result;
            
            privateGallery.images.unshift(newImage);
            uploadedCount++;
            
            // Guardar después de procesar todas las imágenes
            if (uploadedCount === selectedImages.length) {
                savePrivateGallery();
                loadImages();
                loadAlbums();
                closeUploadModal();
                showNotification(`✅ ${uploadedCount} imagen(es) subida(s) de forma privada`, 'success');
            }
        };
        reader.readAsDataURL(file);
    });
}

// ==================== ÁLBUMES ====================

// Crear nuevo álbum
function createNewAlbum() {
    document.getElementById('createAlbumModal').style.display = 'flex';
    document.getElementById('albumNameInput').value = '';
    document.getElementById('albumDescriptionInput').value = '';
    selectedAlbumIcon = '📁';
    document.getElementById('selectedAlbumIcon').value = '📁';
    document.querySelectorAll('.album-icon-btn').forEach(btn => btn.classList.remove('active'));
}

// Cerrar modal de crear álbum
function closeCreateAlbumModal() {
    document.getElementById('createAlbumModal').style.display = 'none';
}

// Seleccionar icono de álbum
function selectAlbumIcon(icon) {
    selectedAlbumIcon = icon;
    document.getElementById('selectedAlbumIcon').value = icon;
    
    document.querySelectorAll('.album-icon-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.album-icon-btn').classList.add('active');
}

// Confirmar creación de álbum
function confirmCreateAlbum() {
    const albumName = document.getElementById('albumNameInput').value.trim();
    const albumDescription = document.getElementById('albumDescriptionInput').value.trim();
    
    if (!albumName) {
        showNotification('❌ El nombre del álbum es obligatorio', 'error');
        return;
    }
    
    const now = new Date();
    const newAlbum = {
        id: 'album_' + Date.now(),
        nombre: albumName,
        icono: selectedAlbumIcon,
        descripcion: albumDescription,
        fechaCreacion: now.toLocaleDateString('es-ES'),
        horaCreacion: now.toLocaleTimeString('es-ES'),
        imagenCount: 0,
        privado: true
    };
    
    privateGallery.albums.push(newAlbum);
    savePrivateGallery();
    loadAlbums();
    closeCreateAlbumModal();
    
    showNotification(`✅ Álbum "${albumName}" creado correctamente`, 'success');
}

// Cargar álbumes
function loadAlbums() {
    const grid = document.getElementById('albumsGrid');
    if (!grid) return;
    
    if (privateGallery.albums.length === 0) {
        grid.innerHTML = `
            <div class="no-albums">
                <i class="fas fa-folder-open"></i>
                <h3>No hay álbumes</h3>
                <p>Crea tu primer álbum privado</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = privateGallery.albums.map(album => `
        <div class="album-item" onclick="openAlbum('${album.id}')">
            <div class="album-cover">
                <span class="album-icon">${album.icono}</span>
                ${album.imagenCount > 0 ? `
                    <div class="album-preview-count">
                        ${album.imagenCount} imágenes
                    </div>
                ` : ''}
            </div>
            <div class="album-info">
                <h3>${album.nombre}</h3>
                <p>${album.imagenCount || 0} imágenes</p>
                <p class="album-date"><i class="fas fa-calendar"></i> ${album.fechaCreacion}</p>
            </div>
            ${album.id !== 'album_general' ? `
                <div class="album-actions">
                    <button onclick="event.stopPropagation(); editAlbum('${album.id}')" class="album-action-btn" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="event.stopPropagation(); deleteAlbum('${album.id}')" class="album-action-btn delete" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Abrir álbum
function openAlbum(albumId) {
    const album = privateGallery.albums.find(a => a.id === albumId);
    if (!album) return;
    
    currentFilter = 'album';
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    
    const grid = document.getElementById('imagesGrid');
    const albumImages = privateGallery.images.filter(img => img.albumId === albumId);
    
    // Actualizar título
    const headerTitle = document.querySelector('.images-header h2');
    if (headerTitle) {
        headerTitle.textContent = `${album.icono} ${album.nombre}`;
    }
    
    if (albumImages.length === 0) {
        grid.innerHTML = `
            <div class="no-images">
                <i class="fas fa-folder-open"></i>
                <h3>Álbum vacío</h3>
                <p>Sube imágenes a este álbum</p>
                <button class="btn-upload-to-album" onclick="openUploadModal()">
                    <i class="fas fa-upload"></i>
                    Subir Imágenes
                </button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = albumImages.map(img => `
        <div class="image-item" onclick="openImagePreview('${img.id}')">
            <img src="${img.url}" alt="${img.nombre}" loading="lazy">
            <div class="image-overlay">
                <button onclick="event.stopPropagation(); toggleFavorite('${img.id}')" 
                        class="overlay-btn ${img.favorito ? 'active' : ''}" 
                        title="${img.favorito ? 'Quitar de favoritos' : 'Añadir a favoritos'}">
                    <i class="${img.favorito ? 'fas' : 'far'} fa-heart"></i>
                </button>
                <button onclick="event.stopPropagation(); moveImage('${img.id}')" 
                        class="overlay-btn" 
                        title="Mover a otro álbum">
                    <i class="fas fa-folder-open"></i>
                </button>
                <button onclick="event.stopPropagation(); deleteImage('${img.id}')" 
                        class="overlay-btn delete" 
                        title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            ${img.favorito ? '<div class="favorite-badge"><i class="fas fa-heart"></i></div>' : ''}
            <div class="image-date-badge">
                <i class="fas fa-clock"></i> ${img.fecha}
            </div>
        </div>
    `).join('');
    
    showNotification(`📁 Viendo álbum: ${album.nombre}`, 'success');
}

// Editar álbum
function editAlbum(albumId) {
    const album = privateGallery.albums.find(a => a.id === albumId);
    if (!album) return;
    
    const newName = prompt('Nuevo nombre del álbum:', album.nombre);
    if (newName && newName.trim() && newName !== album.nombre) {
        album.nombre = newName.trim();
        savePrivateGallery();
        loadAlbums();
        showNotification('✅ Álbum actualizado', 'success');
    }
}

// Eliminar álbum
function deleteAlbum(albumId) {
    if (albumId === 'album_general') {
        showNotification('❌ No se puede eliminar el álbum general', 'error');
        return;
    }
    
    const album = privateGallery.albums.find(a => a.id === albumId);
    if (!confirm(`¿Estás seguro de eliminar el álbum "${album.nombre}"? Las imágenes se moverán al álbum general.`)) {
        return;
    }
    
    // Mover imágenes al álbum general
    privateGallery.images.forEach(img => {
        if (img.albumId === albumId) {
            img.albumId = 'album_general';
        }
    });
    
    // Eliminar álbum
    privateGallery.albums = privateGallery.albums.filter(a => a.id !== albumId);
    
    savePrivateGallery();
    loadAlbums();
    loadImages();
    
    showNotification('🗑️ Álbum eliminado', 'success');
}

// ==================== IMÁGENES ====================

// Cargar imágenes
function loadImages(filter = 'all', albumId = null) {
    const grid = document.getElementById('imagesGrid');
    const headerTitle = document.querySelector('.images-header h2');
    
    if (!grid) return;
    
    currentFilter = filter;
    let imagesToShow = privateGallery.images;
    
    // Restaurar título
    if (headerTitle) {
        headerTitle.textContent = '🖼️ Todas mis Imágenes';
    }
    
    // Aplicar filtros
    if (filter === 'favorites') {
        imagesToShow = privateGallery.images.filter(img => img.favorito);
        if (headerTitle) headerTitle.textContent = '❤️ Mis Favoritas';
    } else if (filter === 'recent') {
        imagesToShow = [...privateGallery.images].sort((a, b) => b.timestamp - a.timestamp).slice(0, 20);
        if (headerTitle) headerTitle.textContent = '🕐 Recientes (Últimas 20)';
    } else if (filter === 'albums') {
        // Mostrar vista por álbumes
        loadAlbums();
        return;
    }
    
    // Ordenar por fecha (más reciente primero)
    imagesToShow = [...imagesToShow].sort((a, b) => b.timestamp - a.timestamp);
    
    if (imagesToShow.length === 0) {
        grid.innerHTML = `
            <div class="no-images">
                <i class="fas fa-camera"></i>
                <h3>No hay imágenes</h3>
                <p>${filter === 'favorites' ? 'Marca imágenes como favoritas para verlas aquí' : 'Sube tus primeras imágenes privadas'}</p>
                <button class="btn-upload-to-album" onclick="openUploadModal()">
                    <i class="fas fa-upload"></i>
                    Subir Imágenes
                </button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = imagesToShow.map(img => {
        const album = privateGallery.albums.find(a => a.id === img.albumId);
        return `
            <div class="image-item" onclick="openImagePreview('${img.id}')">
                <img src="${img.url}" alt="${img.nombre}" loading="lazy">
                <div class="image-overlay">
                    <button onclick="event.stopPropagation(); toggleFavorite('${img.id}')" 
                            class="overlay-btn ${img.favorito ? 'active' : ''}" 
                            title="${img.favorito ? 'Quitar de favoritos' : 'Añadir a favoritos'}">
                        <i class="${img.favorito ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                    <button onclick="event.stopPropagation(); moveImage('${img.id}')" 
                            class="overlay-btn" 
                            title="Mover a otro álbum">
                        <i class="fas fa-folder-open"></i>
                    </button>
                    <button onclick="event.stopPropagation(); deleteImage('${img.id}')" 
                            class="overlay-btn delete" 
                            title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                ${img.favorito ? '<div class="favorite-badge"><i class="fas fa-heart"></i></div>' : ''}
                <div class="image-date-badge">
                    <i class="fas fa-clock"></i> ${img.fecha}
                </div>
                ${album && album.id !== 'album_general' ? `
                    <div class="image-album-badge">
                        ${album.icono} ${album.nombre}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Filtrar imágenes
function filterImages(filter) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadImages(filter);
}

// Abrir previsualización de imagen
function openImagePreview(imageId) {
    const image = privateGallery.images.find(img => img.id === imageId);
    if (!image) {
        showNotification('❌ Imagen no encontrada', 'error');
        return;
    }
    
    currentImageId = imageId;
    const album = privateGallery.albums.find(a => a.id === image.albumId);
    
    document.getElementById('previewImage').src = image.url;
    document.getElementById('previewDescription').textContent = image.descripcion || 'Sin descripción';
    document.getElementById('previewDate').innerHTML = `<i class="fas fa-calendar"></i> ${image.fecha}`;
    document.getElementById('previewTime').innerHTML = `<i class="fas fa-clock"></i> ${image.hora}`;
    document.getElementById('previewSize').innerHTML = `<i class="fas fa-database"></i> ${(image.size / 1024).toFixed(1)} KB`;
    document.getElementById('previewDimensions').innerHTML = `<i class="fas fa-expand"></i> ${image.width || '?'} x ${image.height || '?'}`;
    document.getElementById('previewAlbum').innerHTML = `<i class="fas fa-folder"></i> ${album ? album.nombre : 'General'}`;
    document.getElementById('previewFilename').innerHTML = `<i class="fas fa-file-image"></i> ${image.nombre}`;
    
    document.getElementById('favoriteIcon').className = image.favorito ? 'fas fa-heart' : 'far fa-heart';
    
    document.getElementById('imagePreviewModal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Cerrar previsualización
function closeImagePreview() {
    document.getElementById('imagePreviewModal').style.display = 'none';
    document.body.style.overflow = 'auto';
    currentImageId = null;
}

// Toggle favorito
function toggleFavorite(imageId = currentImageId) {
    if (!imageId) return;
    
    const image = privateGallery.images.find(img => img.id === imageId);
    if (image) {
        image.favorito = !image.favorito;
        savePrivateGallery();
        loadImages(currentFilter);
        
        // Actualizar icono en modal si está abierto
        const icon = document.getElementById('favoriteIcon');
        if (icon && currentImageId === imageId) {
            icon.className = image.favorito ? 'fas fa-heart' : 'far fa-heart';
        }
        
        showNotification(image.favorito ? '❤️ Añadido a favoritos' : '💔 Eliminado de favoritos', 'success');
    }
}

// Mover imagen a otro álbum
function moveImage(imageId) {
    const image = privateGallery.images.find(img => img.id === imageId);
    if (!image) return;
    
    // Crear select de álbumes
    const albumOptions = privateGallery.albums.map(album => 
        `<option value="${album.id}" ${album.id === image.albumId ? 'selected' : ''}>${album.icono} ${album.nombre}</option>`
    ).join('');
    
    const newAlbumId = prompt(
        `Mover imagen a otro álbum:\n\n${privateGallery.albums.map((a, i) => `${i + 1}. ${a.icono} ${a.nombre}`).join('\n')}\n\nEscribe el número del álbum:`
    );
    
    if (newAlbumId && !isNaN(newAlbumId)) {
        const albumIndex = parseInt(newAlbumId) - 1;
        if (albumIndex >= 0 && albumIndex < privateGallery.albums.length) {
            const oldAlbumId = image.albumId;
            image.albumId = privateGallery.albums[albumIndex].id;
            
            savePrivateGallery();
            loadImages(currentFilter);
            loadAlbums();
            
            showNotification(`📁 Imagen movida a "${privateGallery.albums[albumIndex].nombre}"`, 'success');
        }
    }
}

// Descargar imagen
function downloadImage() {
    const image = privateGallery.images.find(img => img.id === currentImageId);
    if (!image) return;
    
    const link = document.createElement('a');
    link.href = image.url;
    link.download = image.nombre;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('📥 Imagen descargada', 'success');
}

// Editar información de imagen
function editImageInfo() {
    const image = privateGallery.images.find(img => img.id === currentImageId);
    if (!image) return;
    
    document.getElementById('editImageDescription').value = image.descripcion || '';
    document.getElementById('editImageFavorite').checked = image.favorito;
    
    // Cargar álbumes en el select
    const albumSelect = document.getElementById('editImageAlbum');
    albumSelect.innerHTML = '';
    privateGallery.albums.forEach(album => {
        albumSelect.innerHTML += `
            <option value="${album.id}" ${album.id === image.albumId ? 'selected' : ''}>
                ${album.icono} ${album.nombre}
            </option>
        `;
    });
    
    document.getElementById('editImageModal').style.display = 'flex';
}

// Cerrar modal de edición
function closeEditImageModal() {
    document.getElementById('editImageModal').style.display = 'none';
}

// Guardar cambios de imagen
function saveImageChanges() {
    const image = privateGallery.images.find(img => img.id === currentImageId);
    if (!image) return;
    
    image.descripcion = document.getElementById('editImageDescription').value;
    image.albumId = document.getElementById('editImageAlbum').value;
    image.favorito = document.getElementById('editImageFavorite').checked;
    
    savePrivateGallery();
    loadImages(currentFilter);
    loadAlbums();
    closeEditImageModal();
    openImagePreview(currentImageId);
    
    showNotification('✅ Cambios guardados', 'success');
}

// Eliminar imagen
function deleteImage(imageId = currentImageId) {
    if (!imageId) return;
    
    const image = privateGallery.images.find(img => img.id === imageId);
    if (!confirm(`¿Estás seguro de eliminar "${image.nombre}"? Esta acción no se puede deshacer.`)) {
        return;
    }
    
    const imageIndex = privateGallery.images.findIndex(img => img.id === imageId);
    if (imageIndex !== -1) {
        privateGallery.images.splice(imageIndex, 1);
        savePrivateGallery();
        loadImages(currentFilter);
        loadAlbums();
        
        if (currentImageId === imageId) {
            closeImagePreview();
        }
        
        showNotification('🗑️ Imagen eliminada', 'success');
    }
}

// ==================== UTILIDADES ====================

// Cerrar todos los modales
function closeAllModals() {
    closeUploadModal();
    closeImagePreview();
    closeCreateAlbumModal();
    closeEditImageModal();
}

// Mostrar notificación
function showNotification(message, type = 'success') {
    // Eliminar notificaciones anteriores
    const existing = document.querySelectorAll('.notificacion');
    existing.forEach(n => n.remove());
    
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
        font-weight: 600;
        max-width: 400px;
    `;
    
    document.body.appendChild(notif);
    setTimeout(() => {
        notif.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    const uploadModal = document.getElementById('uploadModal');
    const previewModal = document.getElementById('imagePreviewModal');
    const albumModal = document.getElementById('createAlbumModal');
    const editModal = document.getElementById('editImageModal');
    
    if (event.target === uploadModal) {
        closeUploadModal();
    }
    if (event.target === previewModal) {
        closeImagePreview();
    }
    if (event.target === albumModal) {
        closeCreateAlbumModal();
    }
    if (event.target === editModal) {
        closeEditImageModal();
    }
}

// Prevenir cierre accidental con imágenes cargadas
window.addEventListener('beforeunload', (e) => {
    if (selectedImages.length > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
});

// Exportar funciones para uso global
window.openUploadModal = openUploadModal;
window.closeUploadModal = closeUploadModal;
window.handleFileSelect = handleFileSelect;
window.confirmUpload = confirmUpload;
window.createNewAlbum = createNewAlbum;
window.closeCreateAlbumModal = closeCreateAlbumModal;
window.selectAlbumIcon = selectAlbumIcon;
window.confirmCreateAlbum = confirmCreateAlbum;
window.openAlbum = openAlbum;
window.editAlbum = editAlbum;
window.deleteAlbum = deleteAlbum;
window.filterImages = filterImages;
window.loadImages = loadImages;
window.openImagePreview = openImagePreview;
window.closeImagePreview = closeImagePreview;
window.toggleFavorite = toggleFavorite;
window.moveImage = moveImage;
window.downloadImage = downloadImage;
window.editImageInfo = editImageInfo;
window.closeEditImageModal = closeEditImageModal;
window.saveImageChanges = saveImageChanges;
window.deleteImage = deleteImage;