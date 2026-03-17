function obterToken() {
    return sessionStorage.getItem('token');
}

function obterUsuarioLogado() {
    const usuario = sessionStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
}

function limparSessao() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('alunoIdSelecionado');
}

function redirecionarParaLogin() {
    limparSessao();
    window.location.href = '/';
}

function garantirAutenticacao() {
    const token = obterToken();
    const usuario = obterUsuarioLogado();

    if (!token || !usuario) {
        redirecionarParaLogin();
        return false;
    }

    return true;
}

function obterTipoUsuario() {
    const usuario = obterUsuarioLogado();
    return usuario?.tipo || '';
}

function usuarioEhDocente() {
    return obterTipoUsuario() === 'DOCENTE';
}

function usuarioEhPedagogico() {
    return obterTipoUsuario() === 'PEDAGOGICO';
}

function usuarioEhCoordenacao() {
    return obterTipoUsuario() === 'COORDENACAO';
}

function usuarioPodeCriarRegistro() {
    return ['DOCENTE', 'PEDAGOGICO', 'COORDENACAO'].includes(obterTipoUsuario());
}

function usuarioPodeConcluirRegistro() {
    return ['PEDAGOGICO', 'COORDENACAO'].includes(obterTipoUsuario());
}

function usuarioPodeEditarRegistro(registro) {
    const usuario = obterUsuarioLogado();

    if (!usuario || !registro) return false;

    if (usuarioEhPedagogico() || usuarioEhCoordenacao()) {
        return true;
    }

    if (usuarioEhDocente()) {
        return Number(registro.usuario_id) === Number(usuario.id);
    }

    return false;
}

async function fetchComAuth(url, options = {}) {
    const token = obterToken();

    const headers = {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`
    };

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }

    const resposta = await fetch(url, {
        ...options,
        headers
    });

    if (resposta.status === 401) {
        redirecionarParaLogin();
        throw new Error('Sessão expirada.');
    }

    return resposta;
}