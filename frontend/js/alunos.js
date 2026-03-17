(() => {
    const API_URL = '/alunos';

    const listaAlunos = document.getElementById('listaAlunos');
    const buscaAluno = document.getElementById('buscaAluno');
    const filtroCurso = document.getElementById('filtroCurso');
    const filtroTurma = document.getElementById('filtroTurma');

    if (!listaAlunos || !buscaAluno || !filtroCurso || !filtroTurma) {
        return;
    }

    let alunos = [];
    let alunosFiltrados = [];

    async function carregarAlunos() {
        try {
            const resposta = await fetch(API_URL);
            const dados = await resposta.json();

            if (!dados.sucesso) {
                throw new Error('Não foi possível carregar os alunos.');
            }

            alunos = dados.dados || [];
            alunosFiltrados = [...alunos];

            preencherFiltros(alunos);
            renderizarAlunos(alunosFiltrados);
        } catch (error) {
            console.error('Erro ao carregar alunos:', error);

            listaAlunos.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger" role="alert">
                        Erro ao carregar os alunos.
                    </div>
                </div>
            `;
        }
    }

    function preencherFiltros(lista) {
        const cursos = [...new Set(lista.map(aluno => aluno.curso).filter(Boolean))].sort();
        const turmas = [...new Set(lista.map(aluno => aluno.turma).filter(Boolean))].sort();

        filtroCurso.innerHTML = '<option value="">Todos os cursos</option>';
        filtroTurma.innerHTML = '<option value="">Todas as turmas</option>';

        cursos.forEach(curso => {
            filtroCurso.innerHTML += `<option value="${curso}">${curso}</option>`;
        });

        turmas.forEach(turma => {
            filtroTurma.innerHTML += `<option value="${turma}">${turma}</option>`;
        });
    }

    function aplicarFiltros() {
        const termo = buscaAluno.value.trim().toLowerCase();
        const cursoSelecionado = filtroCurso.value;
        const turmaSelecionada = filtroTurma.value;

        alunosFiltrados = alunos.filter(aluno => {
            const nomeConfere = aluno.nome.toLowerCase().includes(termo);
            const cursoConfere = !cursoSelecionado || aluno.curso === cursoSelecionado;
            const turmaConfere = !turmaSelecionada || aluno.turma === turmaSelecionada;

            return nomeConfere && cursoConfere && turmaConfere;
        });

        renderizarAlunos(alunosFiltrados);
    }

    function renderizarAlunos(lista) {
        if (!lista.length) {
            listaAlunos.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning" role="alert">
                        Nenhum aluno encontrado com os filtros informados.
                    </div>
                </div>
            `;
            return;
        }

        listaAlunos.innerHTML = lista.map(aluno => {
            const foto = aluno.foto
                ? aluno.foto
                : 'data:image/svg+xml;utf8,' + encodeURIComponent(`
                    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
                        <rect width="100%" height="100%" fill="#e9ecef"/>
                        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                              font-family="Arial" font-size="24" fill="#6c757d">
                            Sem Foto
                        </text>
                    </svg>
                `);

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="card card-aluno h-100 shadow-sm border-0" data-aluno-id="${aluno.id}">
                        <img src="${foto}" class="card-img-top foto-aluno" alt="Foto de ${aluno.nome}">
                        <div class="card-body">
                            <h5 class="card-title nome-aluno">${aluno.nome}</h5>
                            <p class="card-text info-aluno mb-1"><strong>Turma:</strong> ${aluno.turma}</p>
                            <p class="card-text info-aluno mb-0"><strong>Curso:</strong> ${aluno.curso}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        adicionarEventosDosCards();
    }

    function adicionarEventosDosCards() {
        const cards = document.querySelectorAll('.card-aluno');

        cards.forEach(card => {
            card.addEventListener('click', () => {
                const id = card.getAttribute('data-aluno-id');
                abrirAluno(id);
            });
        });
    }

    function abrirAluno(id) {
        sessionStorage.setItem('alunoIdSelecionado', id);

        if (typeof carregarPagina === 'function') {
            carregarPagina('aluno.html', 'Detalhes do Aluno');
            return;
        }
    }

    buscaAluno.addEventListener('input', aplicarFiltros);
    filtroCurso.addEventListener('change', aplicarFiltros);
    filtroTurma.addEventListener('change', aplicarFiltros);

    carregarAlunos();
})();