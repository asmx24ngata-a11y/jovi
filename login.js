const ADMIN_EMAIL = 'asmx24ngata@inslaferreria.cat';
const ADMIN_PASSWORD = 'nerea0000';
const ADMIN_NAME = 'Administradora Principal';

const DB = {
    users: JSON.parse(localStorage.getItem('jovi_users')) || [],
    currentUser: JSON.parse(localStorage.getItem('jovi_currentUser')) || null
};

// Si ya está logueado
if (DB.currentUser) {
    window.location.href = 'index.html';
}

function togglePassword(inputId, icon) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = '🙈';
    } else {
        input.type = 'password';
        icon.textContent = '👁️';
    }
}

function login(email, password) {
    // Admin login
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        const adminUser = {
            id: 1,
            nombre: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
            role: 'admin',
            isAdmin: true
        };
        DB.currentUser = adminUser;
        localStorage.setItem('jovi_currentUser', JSON.stringify(DB.currentUser));
        return { success: true, user: adminUser };
    }
    
    // Regular user login
    const user = DB.users.find(u => u.email === email && u.password === password && !u.isAdmin);
    if (user) {
        DB.currentUser = user;
        localStorage.setItem('jovi_currentUser', JSON.stringify(DB.currentUser));
        return { success: true, user };
    }
    
    return { success: false, message: '❌ Credenciales incorrectas' };
}

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const result = login(email, password);
    const msgDiv = document.getElementById('loginMessage');
    
    if (result.success) {
        const isAdmin = result.user.email === ADMIN_EMAIL;
        msgDiv.innerHTML = `<div class="success-msg">✅ Bienvenido${isAdmin ? ' Administradora' : ''}! Redirigiendo...</div>`;
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        msgDiv.innerHTML = '<div class="error-msg">' + result.message + '</div>';
    }
});