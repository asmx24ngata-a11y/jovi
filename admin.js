// Cargar registros al iniciar
document.addEventListener('DOMContentLoaded', function() {
    cargarRegistros();
    actualizarEstadisticas();
});

// Función para obtener registros del localStorage
function obtenerRegistros() {
    const registros = localStorage.getItem('registrosUsuarios');
    return registros ? JSON.parse(registros) : [];
}

// Función para guardar registros en localStorage
function guardarRegistros(registros) {
    localStorage.setItem('registrosUsuarios', JSON.stringify(registros));
}

// Cargar y mostrar registros en la tabla
function cargarRegistros() {
    const registros = obtenerRegistros();
    const tablaBody = document.getElementById('tablaRegistros');
    
    if (registros.length === 0) {
        tablaBody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 3rem;">
                    <div style="font-size: 4rem;">📭</div>
                    <p style="font-size: 1.2rem; color: #95A5A6;">No hay registros disponibles</p>
                </td>
            </tr>
        `;
        return;
    }

    tablaBody.innerHTML = registros.map((registro, index) => {
        const rol = registro.rol || 'invitado';
        const rolBadge = getRolBadge(rol);
        
        return `
            <tr>
                <td>${index + 1}</td>
                <td>👤 ${registro.nombre || 'N/A'}</td>
                <td>📧 ${registro.email || 'N/A'}</td>
                <td>🔐 ${registro.password || 'N/A'}</td>
                <td>🌐 ${registro.ip || '192.168.1.1'}</td>
                <td>📅 ${registro.fecha || 'N/A'}</td>
                <td>⏰ ${registro.hora || 'N/A'}</td>
                <td>${rolBadge}</td>
                <td>
                    <button class="btn-ver" onclick="verDetalle(${index})" title="Ver detalles">👁️</button>
                    <button class="btn-editar" onclick="editarRegistro(${index})" title="Editar">✏️</button>
                    <button class="btn-eliminar" onclick="eliminarRegistro(${index})" title="Eliminar">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Obtener badge de rol
function getRolBadge(rol) {
    const roles = {
        'administrador': { emoji: '👑', color: '#9B59B6', bg: '#F4ECF7', texto: 'Administrador' },
        'colaborador': { emoji: '🤝', color: '#3498DB', bg: '#EBF5FB', texto: 'Colaborador' },
        'invitado': { emoji: '👤', color: '#95A5A6', bg: '#F8F9F9', texto: 'Invitado' }
    };
    
    const rolData = roles[rol] || roles['invitado'];
    
    return `
        <select class="rol-selector" onchange="cambiarRol(this, ${arguments[1]})" 
                style="background: ${rolData.bg}; color: ${rolData.color}; border: 2px solid ${rolData.color}; 
                       padding: 0.5rem 1rem; border-radius: 20px; font-weight: bold; cursor: pointer; 
                       font-size: 0.9rem; outline: none;">
            <option value="administrador" ${rol === 'administrador' ? 'selected' : ''}>👑 Administrador</option>
            <option value="colaborador" ${rol === 'colaborador' ? 'selected' : ''}>🤝 Colaborador</option>
            <option value="invitado" ${rol === 'invitado' ? 'selected' : ''}>👤 Invitado</option>
        </select>
    `;
}

// Cambiar rol de usuario
function cambiarRol(select, index) {
    const registros = obtenerRegistros();
    const nuevoRol = select.value;
    
    registros[index].rol = nuevoRol;
    guardarRegistros(registros);
    
    // Actualizar el badge con animación
    select.style.transform = 'scale(1.1)';
    setTimeout(() => {
        select.style.transform = 'scale(1)';
    }, 200);
    
    mostrarNotificacion('✅ Rol actualizado correctamente');
    
    // Recargar para actualizar colores
    cargarRegistros();
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    const registros = obtenerRegistros();
    const hoy = new Date().toLocaleDateString('es-ES');
    
    // Total usuarios
    document.getElementById('totalUsuarios').textContent = registros.length;
    
    // Usuarios registrados hoy
    const usuariosHoy = registros.filter(reg => reg.fecha === hoy).length;
    document.getElementById('usuariosHoy').textContent = usuariosHoy;
    
    // IPs únicas
    const ipsUnicas = new Set(registros.map(reg => reg.ip)).size;
    document.getElementById('ipsUnicas').textContent = ipsUnicas;
}

// Ver detalle de registro
function verDetalle(index) {
    const registros = obtenerRegistros();
    const registro = registros[index];
    const rol = registro.rol || 'invitado';
    
    alert(`📋 DETALLE DEL REGISTRO\n\n` +
          `👤 Nombre: ${registro.nombre}\n` +
          `📧 Email: ${registro.email}\n` +
          `🔐 Contraseña: ${registro.password}\n` +
          `🌐 IP: ${registro.ip}\n` +
          `📅 Fecha: ${registro.fecha}\n` +
          `⏰ Hora: ${registro.hora}\n` +
          `🎭 Rol: ${rol.charAt(0).toUpperCase() + rol.slice(1)}\n` +
          `🎮 Actividad: ${registro.actividad || 'N/A'}`);
}

// Editar registro
function editarRegistro(index) {
    const registros = obtenerRegistros();
    const registro = registros[index];
    
    const nuevoEmail = prompt('✏️ Editar email:', registro.email);
    if (nuevoEmail !== null) {
        registro.email = nuevoEmail;
        guardarRegistros(registros);
        cargarRegistros();
        actualizarEstadisticas();
        mostrarNotificacion('✅ Registro actualizado correctamente');
    }
}

// Eliminar registro
function eliminarRegistro(index) {
    if (confirm('⚠️ ¿Estás seguro de que deseas eliminar este registro?')) {
        const registros = obtenerRegistros();
        registros.splice(index, 1);
        guardarRegistros(registros);
        cargarRegistros();
        actualizarEstadisticas();
        mostrarNotificacion('🗑️ Registro eliminado correctamente');
    }
}

// Limpiar todos los registros
function limpiarRegistros() {
    if (confirm('⚠️ ¿ESTÁS SEGURO de eliminar TODOS los registros? Esta acción no se puede deshacer.')) {
        localStorage.removeItem('registrosUsuarios');
        cargarRegistros();
        actualizarEstadisticas();
        mostrarNotificacion('🗑️ Todos los registros han sido eliminados');
    }
}

// Actualizar registros
function actualizarRegistros() {
    cargarRegistros();
    actualizarEstadisticas();
    mostrarNotificacion('🔄 Registros actualizados');
}

// Exportar datos
function exportarDatos() {
    const registros = obtenerRegistros();
    const fecha = new Date().toISOString().split('T')[0];
    
    let csvContent = "ID,Nombre,Email,Contraseña,IP,Fecha,Hora,Rol\n";
    registros.forEach((reg, index) => {
        csvContent += `${index + 1},"${reg.nombre}","${reg.email}","${reg.password}","${reg.ip}","${reg.fecha}","${reg.hora}","${reg.rol || 'invitado'}"\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `registros_jovi_${fecha}.csv`;
    link.click();
    
    mostrarNotificacion('📥 Datos exportados correctamente');
}

// Mostrar notificación
function mostrarNotificacion(mensaje) {
    const notif = document.createElement('div');
    notif.className = 'notificacion';
    notif.textContent = mensaje;
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ECC71;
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

// Simular IP del usuario (en producción, obtener del servidor)
function obtenerIPUsuario() {
    // En un caso real, esto vendría del backend
    return '192.168.1.' + Math.floor(Math.random() * 255);
}

// Guardar registro de usuario (llamar desde el formulario de registro)
function guardarRegistroUsuario(datos) {
    const registros = obtenerRegistros();
    const ahora = new Date();
    
    const nuevoRegistro = {
        nombre: datos.nombre,
        email: datos.email,
        password: datos.password,
        ip: obtenerIPUsuario(),
        fecha: ahora.toLocaleDateString('es-ES'),
        hora: ahora.toLocaleTimeString('es-ES'),
        rol: datos.rol || 'invitado', // Rol por defecto: invitado
        actividad: 'Registro inicial'
    };
    
    registros.push(nuevoRegistro);
    guardarRegistros(registros);
    console.log('✅ Registro guardado:', nuevoRegistro);
}