(() => {
    const form = document.getElementById('loginForm');
    const mensagemLogin = document.getElementById('mensagemLogin');

    if (!form) return;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.getElementById('email').value.trim().toLowerCase();
        const senha = document.getElementById('senha').value.trim();

        mensagemLogin.textContent = '';

        if (!email || !senha) {
            mensagemLogin.textContent = 'Preencha e-mail e senha.';
            return;
        }

        try {
            const resposta = await fetch('/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, senha })
            });

            const resultado = await resposta.json();

            if (!resposta.ok || !resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Não foi possível realizar o login.');
            }

            sessionStorage.setItem('token', resultado.token);
            sessionStorage.setItem('usuario', JSON.stringify(resultado.usuario));

            window.location.href = '/dashboard.html';
        } catch (error) {
            console.error('Erro no login:', error);
            mensagemLogin.textContent = error.message || 'Erro ao realizar login.';
        }
    });
})();