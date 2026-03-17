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

    async function carregarDetalhesAluno() {
        const alunoId = obterIdAlunoSelecionado();

        if (!alunoId) {
            conteudoAluno.innerHTML = `
                <div class="alert alert-danger">
                    Nenhum aluno foi selecionado.
                </div>
            `;
            return;
        }

        try {
            const resposta = await fetch(`${API_BASE}/${alunoId}/detalhes`);
            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao carregar detalhes do aluno.');
            }

            const { aluno, registros } = resultado.dados;
            renderizarAluno(aluno, registros);
        } catch (error) {
            console.error('Erro ao carregar detalhes do aluno:', error);

            conteudoAluno.innerHTML = `
                <div class="alert alert-danger">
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

        conteudoAluno.innerHTML = `
            <div class="row g-4">
                <div class="col-lg-4">
                    <div class="card shadow-sm border-0 h-100">
                        <img src="${foto}" class="card-img-top foto-aluno-detalhe" alt="Foto de ${aluno.nome}">
                        <div class="card-body">
                            <h3 class="card-title mb-3">${aluno.nome}</h3>
                            <p class="mb-2"><strong>Curso:</strong> ${aluno.curso}</p>
                            <p class="mb-2"><strong>Turma:</strong> ${aluno.turma}</p>
                            <p class="mb-0"><strong>ID:</strong> ${aluno.id}</p>
                        </div>
                    </div>
                </div>

                <div class="col-lg-8">
                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h3 class="mb-0">Registros de acompanhamento</h3>
                        <button class="btn btn-primary" type="button" id="btnNovoRegistro">
                            Novo registro
                        </button>
                    </div>

                    <div id="areaFormularioRegistro" class="mb-4" style="display: none;">
                        <div class="card shadow-sm border-0">
                            <div class="card-body">
                                <h5 class="mb-3">Cadastrar novo registro</h5>

                                <form id="formRegistro">
                                    <div class="mb-3">
                                        <label for="titulo" class="form-label">Título</label>
                                        <input type="text" class="form-control" id="titulo" placeholder="Título do registro">
                                    </div>

                                    <div class="mb-3">
                                        <label for="descricao" class="form-label">Descrição</label>
                                        <textarea class="form-control" id="descricao" rows="4" placeholder="Descreva o acompanhamento..." required></textarea>
                                    </div>

                                    <div class="mb-3">
                                        <label for="periodo" class="form-label">Período</label>
                                        <select class="form-select" id="periodo" required>
                                            <option value="">Selecione</option>
                                            <option value="1">1º período</option>
                                            <option value="2">2º período</option>
                                        </select>
                                    </div>

                                    <div class="d-flex gap-2">
                                        <button type="submit" class="btn btn-success">Salvar registro</button>
                                        <button type="button" class="btn btn-outline-secondary" id="btnCancelarRegistro">
                                            Cancelar
                                        </button>
                                    </div>
                                </form>

                                <div id="mensagemRegistro" class="mt-3"></div>
                            </div>
                        </div>
                    </div>

                    <div id="listaRegistros">
                        ${renderizarRegistros(registros)}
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
            <div class="alert alert-warning">
                Este aluno ainda não possui registros de acompanhamento.
            </div>
        `;
        }

        return `
        <div class="timeline">
            ${registros.map(registro => {
            const concluido = registro.status === 'CONCLUIDO';
            const classeStatus = concluido ? 'concluido' : '';
                const badgeStatus = concluido
                    ? `
        <div class="d-flex align-items-center gap-2">
            <span class="badge bg-success">Concluído</span>
            <button class="btn btn-sm btn-outline-primary btn-editar-registro" data-id="${registro.id}">
                Editar
            </button>
        </div>
    `
                    : `
        <div class="d-flex align-items-center gap-2">
            <span class="badge bg-primary">Aberto</span>
            <button class="btn btn-sm btn-outline-primary btn-editar-registro" data-id="${registro.id}">
                Editar
            </button>
            <button class="btn btn-sm btn-outline-success btn-concluir-registro" data-id="${registro.id}">
                Concluir
            </button>
        </div>
    `;

            return `
                    <div class="timeline-item ${classeStatus}">
                        <div class="timeline-content">
                            <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                                <div>
                                    <h5 class="mb-1">${registro.titulo || 'Sem título'}</h5>
                                    <div class="usuario-registro">
                                        <strong>Registrado por:</strong> ${registro.usuario}
                                    </div>
                                </div>
                                <div>
                                    ${badgeStatus}
                                </div>
                            </div>

                            <p class="mb-2">${registro.descricao}</p>

                            <div class="d-flex justify-content-between flex-wrap gap-2">
                                <div class="data-registro">
                                    <strong>Período:</strong> ${registro.periodo}º
                                </div>
                                <div class="data-registro">
                                    <strong>Data:</strong> ${formatarData(registro.criado_em)}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
        }).join('')}
        </div>
    `;
    }

    function formatarData(data) {
        if (!data) return '-';

        const dataObj = new Date(data);
        return dataObj.toLocaleString('pt-BR');
    }

    function abrirFormularioRegistro() {
        const area = document.getElementById('areaFormularioRegistro');
        if (area) {
            area.style.display = 'block';
        }
    }

    function fecharFormularioRegistro() {
        const area = document.getElementById('areaFormularioRegistro');
        const mensagem = document.getElementById('mensagemRegistro');
        const form = document.getElementById('formRegistro');

        if (area) {
            area.style.display = 'none';
        }

        if (mensagem) {
            mensagem.innerHTML = '';
        }

        if (form) {
            form.reset();
        }
    }

    function editarRegistro(registroId) {
        const alunoId = obterIdAlunoSelecionado();

        fetch(`${API_BASE}/${alunoId}/detalhes`)
            .then(res => res.json())
            .then(resultado => {
                if (!resultado.sucesso) return;

                const registros = resultado.dados.registros || [];
                const registro = registros.find(r => String(r.id) === String(registroId));

                if (!registro) return;

                registroEmEdicao = registro.id;

                abrirFormularioRegistro();

                document.getElementById('titulo').value = registro.titulo || '';
                document.getElementById('descricao').value = registro.descricao || '';
                document.getElementById('periodo').value = registro.periodo || '';

            })
            .catch(error => {
                console.error('Erro ao carregar registro para edição:', error);
            });
    }

    async function salvarRegistro(event) {
        event.preventDefault();

        const alunoId = obterIdAlunoSelecionado();
        const titulo = document.getElementById('titulo').value.trim();
        const descricao = document.getElementById('descricao').value.trim();
        const periodo = document.getElementById('periodo').value;
        const mensagemRegistro = document.getElementById('mensagemRegistro');

        const payload = {
            aluno_id: Number(alunoId),
            usuario_id: 1,
            titulo,
            descricao,
            periodo
        };

        try {
            let resposta;

            if (registroEmEdicao) {
                resposta = await fetch(`${API_REGISTROS}/${registroEmEdicao}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        usuario_id: 1,
                        titulo,
                        descricao,
                        periodo,
                        status: 'ABERTO'
                    })
                });
            } else {
                resposta = await fetch(API_REGISTROS, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
            }

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao salvar registro.');
            }

            mensagemRegistro.innerHTML = `
            <div class="alert alert-success">
                ${registroEmEdicao ? 'Registro atualizado com sucesso.' : 'Registro salvo com sucesso.'}
            </div>
        `;

            registroEmEdicao = null;

            setTimeout(() => {
                carregarDetalhesAluno();
            }, 800);
        } catch (error) {
            console.error('Erro ao salvar registro:', error);

            mensagemRegistro.innerHTML = `
            <div class="alert alert-danger">
                Erro ao salvar registro.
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
            const alunoId = obterIdAlunoSelecionado();

            const respostaDetalhes = await fetch(`${API_BASE}/${alunoId}/detalhes`);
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
                usuario_id: 1,
                titulo: registro.titulo || '',
                descricao: registro.descricao,
                periodo: String(registro.periodo),
                status: 'CONCLUIDO'
            };

            const resposta = await fetch(`${API_REGISTROS}/${registroId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const resultado = await resposta.json();

            if (!resultado.sucesso) {
                throw new Error(resultado.mensagem || 'Erro ao concluir registro.');
            }

            carregarDetalhesAluno();
        } catch (error) {
            console.error('Erro ao concluir registro:', error);
            alert('Erro ao concluir registro.');
        }
    }

    carregarDetalhesAluno();
})();