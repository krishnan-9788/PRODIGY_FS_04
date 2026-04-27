const API_URL = '/api/auth';

document.addEventListener('DOMContentLoaded', () => {
    const authForm = document.getElementById('auth-form');
    const toggleAuth = document.getElementById('toggle-auth');
    const authTitle = document.getElementById('auth-title');
    const authBtn = document.getElementById('auth-btn');
    const toggleMsg = document.getElementById('toggle-msg');
    
    let isLogin = true;

    // Check if already logged in
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (token && user && window.location.pathname.endsWith('index.html')) {
        window.location.href = 'chat.html';
    }

    if (window.location.pathname.includes('chat.html')) {
        if (!token) window.location.href = 'index.html';
        document.getElementById('display-name').innerText = user.username;
        
        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }

    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    const switchAuth = (mode) => {
        isLogin = mode === 'login';
        
        // Update Tabs
        tabLogin.classList.toggle('active', isLogin);
        tabRegister.classList.toggle('active', !isLogin);
        
        // Update Button and Title
        authBtn.innerText = isLogin ? 'Login' : 'Register';
        
        // Update Footer Message
        toggleMsg.innerHTML = isLogin ? 
            'Don\'t have an account? <a href="#" id="toggle-auth">Register</a>' : 
            'Already have an account? <a href="#" id="toggle-auth">Login</a>';
    };

    if (tabLogin) tabLogin.onclick = () => switchAuth('login');
    if (tabRegister) tabRegister.onclick = () => switchAuth('register');

    if (toggleMsg) {
        toggleMsg.addEventListener('click', (e) => {
            if (e.target.id === 'toggle-auth') {
                e.preventDefault();
                switchAuth(isLogin ? 'register' : 'login');
            }
        });
    }

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const endpoint = isLogin ? '/login' : '/register';

            try {
                const res = await fetch(`${API_URL}${endpoint}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                
                const data = await res.json();
                if (res.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    window.location.href = 'chat.html';
                } else {
                    alert(data.message);
                }
            } catch (err) {
                console.error(err);
                alert('An error occurred');
            }
        });
    }
});
