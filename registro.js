const ADMIN_EMAIL = 'asmx24ngata@inslaferreria.cat';

const DB = {
    users: JSON.parse(localStorage.getItem('jovi_users')) || [],
    currentUser: JSON.parse(localStorage.getItem('jovi_currentUser')) || null
};

// Si ya está logueado
if (DB.currentUser) {
    window.location.href = 'index.html';
}

// Tabs
function showTab(tab) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    
    if (tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
    }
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

function register(nombre, email, password) {
    if (email === ADMIN_EMAIL) {
        return { success: false, message: '❌ Este email está reservado' };
    }
    
    if (DB.users.find(u => u.email === email)) {
        return { success: false, message: '❌ Email ya registrado' };
    }
    
    DB.users.push({
        id: DB.users.length + 1,
        nombre,
        email,
        password,
        role: 'invitado',
        fechaRegistro: new Date().toISOString(),
        isAdmin: false
    });
    
    localStorage.setItem('jovi_users', JSON.stringify(DB.users));
    return { success: true, message: '✅ Registro exitoso' };
}

function login(email, password) {
    if (email === ADMIN_EMAIL) {
        return { success: false, message: '❌ Usa el login de admin' };
    }
    
    const user = DB.users.find(u => u.email === email && u.password === password);
    if (user) {
        DB.currentUser = user;
        localStorage.setItem('jovi_currentUser', JSON.stringify(DB.currentUser));
        return { success: true, user };
    }
    
    return { success: false, message: '❌ Credenciales incorrectas' };
}

// Register form
document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('regNombre').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;
    
    if (password !== passwordConfirm) {
        document.getElementById('registerMessage').innerHTML = 
            '<div class="error-msg">❌ Las contraseñas no coinciden</div>';
        return;
    }
    
    const result = register(nombre, email, password);
    const msgDiv = document.getElementById('registerMessage');
    
    if (result.success) {
        msgDiv.innerHTML = '<div class="success-msg">✅ Registro exitoso. Inicia sesión.</div>';
        setTimeout(() => {
            showTab('login');
            document.getElementById('loginEmail').value = email;
            document.getElementById('registerForm').reset();
        }, 1500);
    } else {
        msgDiv.innerHTML = '<div class="error-msg">' + result.message + '</div>';
    }
});

// Login form
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const result = login(email, password);
    const msgDiv = document.getElementById('loginMessage');
    
    if (result.success) {
        msgDiv.innerHTML = '<div class="success-msg">✅ Bienvenido! Redirigiendo...</div>';
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        msgDiv.innerHTML = '<div class="error-msg">' + result.message + '</div>';
    }
});