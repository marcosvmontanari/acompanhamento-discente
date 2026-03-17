(() => {
    const API_URL = '/usuarios';

    const form = document.getElementById('formUsuario');
    const usuarioIdEdicao = document.getElementById('usuarioIdEdicao');
    const nomeUsuario = document.getElementById('nomeUsuario');
    const emailUsuario = document.getElementById('emailUsuario');
    const tipoUsuario = document.getElementById('tipoUsuario');
    const senhaUsuario = document.getElementById('senhaUsuario');
    const grupoSenhaUsuario = document.getElementById('grupoSenhaUsuario');
    const mensagemUsuario = document.getElementById('mensagemUsuario');
    const corpoTabelaUsuarios = document.getElementById('corpoTabelaUsuarios');
    const buscaUsuario = document.getElementById('buscaUsuario');
    const tituloFormularioUsuario = document.getElementById('tituloFormularioUsuario');
    const btnSalvarUsuario = document.getElementById('btnSalvarUsuario');
    const btnCancelarEdicaoUsuario = document.getElementById('btnCancelarEdicaoUsuario');

    if (!form || !corpoTabelaUsuarios) {
        return;
    }

    let usuarios = [];
    let usuariosFiltrados = [];

    function usuarioLogadoEhCoordenacao() {
        return obterTipoUsuario() === 'COORDENACAO';
    }

    function resetarFormulario() {
        usuarioIdEdicao.value = '';
        form.reset();
        tituloFormularioUsuario.textContent = 'Cadastrar novo usuário';
        btnSalvarUsuario.textContent = 'Salvar usuário';
        btnCancelarEdicaoUsuario.style.display = 'none';
        grupoSenhaUsuario.style.display = 'block';
        mensagemUsuario.innerHTML = '';
    }

    async function carregarUsuarios() {
        try {
            const resposta = await fetchComAuth(API_URL);
            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao carregar usuários.');
            }

            usuarios = resultado.dados || [];
            usuariosFiltrados = [...usuarios];

            renderizarTabela();
        } catch (error) {
            console.error('Erro ao carregar usuários:', error);

            corpoTabelaUsuarios.innerHTML = `
                <tr>
                    <td colspan="5">Erro ao carregar usuários.</td>
                </tr>
            `;
        }
    }

    function aplicarBusca() {
        const termo = buscaUsuario.value.trim().toLowerCase();

        usuariosFiltrados = usuarios.filter(usuario => {
            const nome = String(usuario.nome || '').toLowerCase();
            const email = String(usuario.email || '').toLowerCase();

            return nome.includes(termo) || email.includes(termo);
        });

        renderizarTabela();
    }

    function renderizarTabela() {
        if (!usuariosFiltrados.length) {
            corpoTabelaUsuarios.innerHTML = `
                <tr>
                    <td colspan="5">Nenhum usuário encontrado.</td>
                </tr>
            `;
            return;
        }

        corpoTabelaUsuarios.innerHTML = usuariosFiltrados.map(usuario => `
            <tr>
                <td>${usuario.nome}</td>
                <td>${usuario.email}</td>
                <td>${usuario.tipo}</td>
                <td>
                    <span class="badge-status ${usuario.ativo ? 'badge-ativo' : 'badge-inativo'}">
                        ${usuario.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                </td>
                <td>
                    <div class="acoes-tabela">
                        <button class="btn-tabela btn-editar" data-id="${usuario.id}">
                            Editar
                        </button>
                        <button class="btn-tabela btn-status" data-id="${usuario.id}" data-ativo="${usuario.ativo ? '1' : '0'}">
                            ${usuario.ativo ? 'Inativar' : 'Ativar'}
                        </button>
                        <button class="btn-tabela btn-senha" data-id="${usuario.id}">
                            Redefinir senha
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        adicionarEventosTabela();
    }

    function adicionarEventosTabela() {
        document.querySelectorAll('.btn-editar').forEach(botao => {
            botao.addEventListener('click', () => {
                const id = botao.getAttribute('data-id');
                editarUsuario(id);
            });
        });

        document.querySelectorAll('.btn-status').forEach(botao => {
            botao.addEventListener('click', async () => {
                const id = botao.getAttribute('data-id');
                const ativoAtual = botao.getAttribute('data-ativo') === '1';
                await alterarStatusUsuario(id, !ativoAtual);
            });
        });

        document.querySelectorAll('.btn-senha').forEach(botao => {
            botao.addEventListener('click', async () => {
                const id = botao.getAttribute('data-id');
                await redefinirSenhaUsuario(id);
            });
        });
    }

    function editarUsuario(id) {
        const usuario = usuarios.find(item => String(item.id) === String(id));

        if (!usuario) return;

        usuarioIdEdicao.value = usuario.id;
        nomeUsuario.value = usuario.nome || '';
        emailUsuario.value = usuario.email || '';
        tipoUsuario.value = usuario.tipo || '';

        tituloFormularioUsuario.textContent = 'Editar usuário';
        btnSalvarUsuario.textContent = 'Atualizar usuário';
        btnCancelarEdicaoUsuario.style.display = 'inline-block';
        grupoSenhaUsuario.style.display = 'none';
        mensagemUsuario.innerHTML = '';
    }

    async function alterarStatusUsuario(id, ativo) {
        try {
            const resposta = await fetchComAuth(`${API_URL}/${id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ ativo })
            });

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao alterar status.');
            }

            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-sucesso">${resultado.mensagem}</div>
            `;

            await carregarUsuarios();
        } catch (error) {
            console.error('Erro ao alterar status:', error);

            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-erro">${error.message || 'Erro ao alterar status.'}</div>
            `;
        }
    }

    async function redefinirSenhaUsuario(id) {
        try {
            const resposta = await fetchComAuth(`${API_URL}/${id}/redefinir-senha`, {
                method: 'PATCH'
            });

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao redefinir senha.');
            }

            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-sucesso">${resultado.mensagem}</div>
            `;
        } catch (error) {
            console.error('Erro ao redefinir senha:', error);

            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-erro">${error.message || 'Erro ao redefinir senha.'}</div>
            `;
        }
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!usuarioLogadoEhCoordenacao()) {
            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-erro">Somente a coordenação pode gerenciar usuários.</div>
            `;
            return;
        }

        const id = usuarioIdEdicao.value.trim();
        const payload = {
            nome: nomeUsuario.value.trim(),
            email: emailUsuario.value.trim(),
            tipo: tipoUsuario.value.trim()
        };

        if (!id) {
            payload.senha = senhaUsuario.value.trim() || '123456';
        }

        try {
            const resposta = await fetchComAuth(id ? `${API_URL}/${id}` : API_URL, {
                method: id ? 'PUT' : 'POST',
                body: JSON.stringify(payload)
            });

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao salvar usuário.');
            }

            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-sucesso">${resultado.mensagem}</div>
            `;

            resetarFormulario();
            await carregarUsuarios();
        } catch (error) {
            console.error('Erro ao salvar usuário:', error);

            mensagemUsuario.innerHTML = `
                <div class="alerta alerta-erro">${error.message || 'Erro ao salvar usuário.'}</div>
            `;
        }
    });

    buscaUsuario.addEventListener('input', aplicarBusca);

    btnCancelarEdicaoUsuario.addEventListener('click', resetarFormulario);

    carregarUsuarios();
})();