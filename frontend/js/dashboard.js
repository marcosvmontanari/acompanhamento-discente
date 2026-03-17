document.addEventListener('DOMContentLoaded', function () {
    const linksMenu = document.querySelectorAll('#menuDashboard a');
    const titulo = document.getElementById('tituloDashboard');

    linksMenu.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();

            const pagina = this.getAttribute('data-page');
            const texto = this.textContent.trim();

            carregarPagina(pagina, texto);
        });
    });
});

async function carregarPagina(pagina, tituloPagina = '') {
    const conteudo = document.getElementById('conteudoDinamico');
    const titulo = document.getElementById('tituloDashboard');

    try {
        const resposta = await fetch(`/pages/${pagina}`);
        const html = await resposta.text();

        conteudo.innerHTML = html;

        if (tituloPagina) {
            titulo.innerText = tituloPagina;
        }

        executarScriptsDoConteudo(conteudo);
    } catch (error) {
        console.error('Erro ao carregar página:', error);

        conteudo.innerHTML = `
            <div class="alert alert-danger">
                Erro ao carregar a página.
            </div>
        `;
    }
}

function executarScriptsDoConteudo(container) {
    const scriptsAntigos = document.querySelectorAll('script[data-dinamico="true"]');
    scriptsAntigos.forEach(script => script.remove());

    const scripts = container.querySelectorAll('script');

    scripts.forEach(scriptOriginal => {
        const novoScript = document.createElement('script');
        novoScript.setAttribute('data-dinamico', 'true');

        if (scriptOriginal.src) {
            const url = new URL(scriptOriginal.src, window.location.origin);
            url.searchParams.set('v', Date.now());
            novoScript.src = url.toString();
        } else {
            novoScript.textContent = scriptOriginal.textContent;
        }

        document.body.appendChild(novoScript);
        scriptOriginal.remove();
    });
}