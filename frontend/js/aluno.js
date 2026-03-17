(() => {
    const API_BASE = '/alunos';
    const API_REGISTROS = '/registros';
    const conteudoAluno = document.getElementById('conteudoAluno');
    let registroEmEdicao = null;

    if (!conteudoAluno) {
        return;
    }

    function obterIdAlunoSelecionado() {
        return sessionStorage.getItem('alunoIdSelecionado');
    }

    function obterUsuarioAtual() {
        return obterUsuarioLogado();
    }

    async function carregarDetalhesAluno() {
        const alunoId = obterIdAlunoSelecionado();

        if (!alunoId) {
            conteudoAluno.innerHTML = `
                <div class="alerta alerta-erro">
                    Nenhum aluno foi selecionado.
                </div>
            `;
            return;
        }

        try {
            const resposta = await fetchComAuth(`${API_BASE}/${alunoId}/detalhes`);
            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao carregar detalhes do aluno.');
            }

            const { aluno, registros } = resultado.dados;
            renderizarAluno(aluno, registros);
        } catch (error) {
            console.error('Erro ao carregar detalhes do aluno:', error);

            conteudoAluno.innerHTML = `
                <div class="alerta alerta-erro">
                    Erro ao carregar os detalhes do aluno.
                </div>
            `;
        }
    }

    function renderizarAluno(aluno, registros) {
        const foto = aluno.foto
            ? aluno.foto
            : 'data:image/svg+xml;utf8,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">
                    <rect width="100%" height="100%" fill="#e9ecef"/>
                    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                          font-family="Arial" font-size="28" fill="#6c757d">
                        Sem Foto
                    </text>
                </svg>
            `);

        const podeCriar = usuarioPodeCriarRegistro();

        conteudoAluno.innerHTML = `
            <div class="detalhe-grid">
                <div class="detalhe-lateral">
                    <div class="painel">
                        <img src="${foto}" class="foto-aluno-detalhe" alt="Foto de ${aluno.nome}">
                        <div class="painel-conteudo">
                            <h3>${aluno.nome}</h3>
                            <p><strong>Curso:</strong> ${aluno.curso}</p>
                            <p><strong>Turma:</strong> ${aluno.turma}</p>
                            <p><strong>ID:</strong> ${aluno.id}</p>
                        </div>
                    </div>
                </div>

                <div class="detalhe-principal">
                    <div class="painel">
                        <div class="painel-topo">
                            <h3>Registros de acompanhamento</h3>
                            ${podeCriar ? `
                                <button type="button" class="btn-primario" id="btnNovoRegistro">
                                    Novo registro
                                </button>
                            ` : ''}
                        </div>

                        ${podeCriar ? `
                            <div id="areaFormularioRegistro" class="formulario-registro" style="display: none;">
                                <div class="painel painel-interno">
                                    <h4 id="tituloFormularioRegistro">Cadastrar novo registro</h4>

                                    <form id="formRegistro">
                                        <div class="campo-formulario">
                                            <label for="titulo">Título</label>
                                            <input type="text" id="titulo" placeholder="Título do registro">
                                        </div>

                                        <div class="campo-formulario">
                                            <label for="descricao">Descrição</label>
                                            <textarea id="descricao" rows="4" placeholder="Descreva o acompanhamento..." required></textarea>
                                        </div>

                                        <div class="campo-formulario">
                                            <label for="periodo">Período</label>
                                            <select id="periodo" required>
                                                <option value="">Selecione</option>
                                                <option value="1">1º período</option>
                                                <option value="2">2º período</option>
                                            </select>
                                        </div>

                                        <div class="acoes-formulario">
                                            <button type="submit" class="btn-primario" id="btnSalvarRegistro">Salvar registro</button>
                                            <button type="button" class="btn-secundario" id="btnCancelarRegistro">Cancelar</button>
                                        </div>
                                    </form>

                                    <div id="mensagemRegistro"></div>
                                </div>
                            </div>
                        ` : `
                            <div class="alerta alerta-aviso">
                                Seu perfil possui acesso de visualização nesta área.
                            </div>
                        `}

                        <div id="listaRegistros">
                            ${renderizarRegistros(registros)}
                        </div>
                    </div>
                </div>
            </div>
        `;

        const formRegistro = document.getElementById('formRegistro');
        const btnNovoRegistro = document.getElementById('btnNovoRegistro');
        const btnCancelarRegistro = document.getElementById('btnCancelarRegistro');

        if (btnNovoRegistro) {
            btnNovoRegistro.addEventListener('click', abrirFormularioRegistro);
        }

        if (btnCancelarRegistro) {
            btnCancelarRegistro.addEventListener('click', fecharFormularioRegistro);
        }

        if (formRegistro) {
            formRegistro.addEventListener('submit', salvarRegistro);
        }

        adicionarEventosBotoesConclusao();
        adicionarEventosBotoesEdicao();
    }

    function renderizarRegistros(registros) {
        if (!registros || registros.length === 0) {
            return `
                <div class="alerta alerta-aviso">
                    Este aluno ainda não possui registros de acompanhamento.
                </div>
            `;
        }

        return registros.map(registro => {
            const concluido = registro.status === 'CONCLUIDO';
            const podeEditar = usuarioPodeEditarRegistro(registro);
            const podeConcluir = !concluido && usuarioPodeConcluirRegistro();

            let acoes = '';

            if (podeEditar) {
                acoes += `
                    <button class="btn-secundario btn-editar-registro" data-id="${registro.id}">
                        Editar
                    </button>
                `;
            }

            if (podeConcluir) {
                acoes += `
                    <button class="btn-primario btn-concluir-registro" data-id="${registro.id}">
                        Concluir
                    </button>
                `;
            }

            return `
                <div class="registro-item ${concluido ? 'registro-concluido' : ''}">
                    <div class="registro-topo">
                        <div>
                            <h4>${registro.titulo || 'Sem título'}</h4>
                            <small>
                                <strong>Registrado por:</strong> ${registro.usuario || '-'}
                            </small>
                        </div>

                        <div class="registro-acoes">
                            <span class="status-badge ${concluido ? 'status-concluido' : 'status-aberto'}">
                                ${concluido ? 'Concluído' : 'Aberto'}
                            </span>
                            ${acoes}
                        </div>
                    </div>

                    <p>${registro.descricao}</p>

                    <div class="registro-rodape">
                        <small><strong>Período:</strong> ${registro.periodo}º</small>
                        <small><strong>Data:</strong> ${formatarData(registro.criado_em)}</small>
                    </div>
                </div>
            `;
        }).join('');
    }

    function formatarData(data) {
        if (!data) return '-';

        const dataObj = new Date(data);
        return dataObj.toLocaleString('pt-BR');
    }

    function abrirFormularioRegistro() {
        const area = document.getElementById('areaFormularioRegistro');
        if (area) area.style.display = 'block';
    }

    function fecharFormularioRegistro() {
        const area = document.getElementById('areaFormularioRegistro');
        const mensagem = document.getElementById('mensagemRegistro');
        const form = document.getElementById('formRegistro');
        const tituloFormulario = document.getElementById('tituloFormularioRegistro');
        const botaoSubmit = document.getElementById('btnSalvarRegistro');

        if (area) area.style.display = 'none';
        if (mensagem) mensagem.innerHTML = '';
        if (form) form.reset();
        if (tituloFormulario) tituloFormulario.textContent = 'Cadastrar novo registro';
        if (botaoSubmit) botaoSubmit.textContent = 'Salvar registro';

        registroEmEdicao = null;
    }

    async function editarRegistro(registroId) {
        const alunoId = obterIdAlunoSelecionado();

        try {
            const resposta = await fetchComAuth(`${API_BASE}/${alunoId}/detalhes`);
            const resultado = await resposta.json();

            if (!resultado.sucesso) return;

            const registros = resultado.dados.registros || [];
            const registro = registros.find(r => String(r.id) === String(registroId));

            if (!registro) return;

            if (!usuarioPodeEditarRegistro(registro)) {
                alert('Você não tem permissão para editar este registro.');
                return;
            }

            registroEmEdicao = registro.id;
            abrirFormularioRegistro();

            document.getElementById('titulo').value = registro.titulo || '';
            document.getElementById('descricao').value = registro.descricao || '';
            document.getElementById('periodo').value = registro.periodo || '';

            document.getElementById('tituloFormularioRegistro').textContent = 'Editar registro';
            document.getElementById('btnSalvarRegistro').textContent = 'Atualizar registro';
        } catch (error) {
            console.error('Erro ao carregar registro para edição:', error);
        }
    }

    async function salvarRegistro(event) {
        event.preventDefault();

        const usuario = obterUsuarioAtual();
        const alunoId = obterIdAlunoSelecionado();
        const titulo = document.getElementById('titulo').value.trim();
        const descricao = document.getElementById('descricao').value.trim();
        const periodo = document.getElementById('periodo').value;
        const mensagemRegistro = document.getElementById('mensagemRegistro');

        if (!usuario) {
            mensagemRegistro.innerHTML = `<div class="alerta alerta-erro">Usuário não autenticado.</div>`;
            return;
        }

        if (!usuarioPodeCriarRegistro()) {
            mensagemRegistro.innerHTML = `<div class="alerta alerta-erro">Seu perfil não pode criar registros.</div>`;
            return;
        }

        if (!descricao || !periodo) {
            mensagemRegistro.innerHTML = `<div class="alerta alerta-erro">Descrição e período são obrigatórios.</div>`;
            return;
        }

        const payload = {
            aluno_id: Number(alunoId),
            usuario_id: usuario.id,
            titulo,
            descricao,
            periodo
        };

        try {
            let resposta;

            if (registroEmEdicao) {
                resposta = await fetchComAuth(`${API_REGISTROS}/${registroEmEdicao}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        usuario_id: usuario.id,
                        titulo,
                        descricao,
                        periodo,
                        status: 'ABERTO'
                    })
                });
            } else {
                resposta = await fetchComAuth(API_REGISTROS, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
            }

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao salvar registro.');
            }

            mensagemRegistro.innerHTML = `
                <div class="alerta alerta-sucesso">
                    ${registroEmEdicao ? 'Registro atualizado com sucesso.' : 'Registro salvo com sucesso.'}
                </div>
            `;

            registroEmEdicao = null;

            setTimeout(() => {
                carregarDetalhesAluno();
            }, 700);
        } catch (error) {
            console.error('Erro ao salvar registro:', error);

            mensagemRegistro.innerHTML = `
                <div class="alerta alerta-erro">
                    ${error.message || 'Erro ao salvar registro.'}
                </div>
            `;
        }
    }

    function adicionarEventosBotoesConclusao() {
        const botoes = document.querySelectorAll('.btn-concluir-registro');

        botoes.forEach(botao => {
            botao.addEventListener('click', async () => {
                const registroId = botao.getAttribute('data-id');
                await concluirRegistro(registroId);
            });
        });
    }

    function adicionarEventosBotoesEdicao() {
        const botoes = document.querySelectorAll('.btn-editar-registro');

        botoes.forEach(botao => {
            botao.addEventListener('click', () => {
                const id = botao.getAttribute('data-id');
                editarRegistro(id);
            });
        });
    }

    async function concluirRegistro(registroId) {
        try {
            if (!usuarioPodeConcluirRegistro()) {
                alert('Você não tem permissão para concluir registros.');
                return;
            }

            const usuario = obterUsuarioAtual();
            const alunoId = obterIdAlunoSelecionado();

            const respostaDetalhes = await fetchComAuth(`${API_BASE}/${alunoId}/detalhes`);
            const resultadoDetalhes = await respostaDetalhes.json();

            if (!resultadoDetalhes.sucesso) {
                throw new Error('Não foi possível obter os dados do aluno.');
            }

            const registros = resultadoDetalhes.dados.registros || [];
            const registro = registros.find(item => String(item.id) === String(registroId));

            if (!registro) {
                throw new Error('Registro não encontrado.');
            }

            const payload = {
                usuario_id: usuario.id,
                titulo: registro.titulo || '',
                descricao: registro.descricao,
                periodo: String(registro.periodo),
                status: 'CONCLUIDO'
            };

            const resposta = await fetchComAuth(`${API_REGISTROS}/${registroId}`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao concluir registro.');
            }

            carregarDetalhesAluno();
        } catch (error) {
            console.error('Erro ao concluir registro:', error);
            alert(error.message || 'Erro ao concluir registro.');
        }
    }

    carregarDetalhesAluno();
})();