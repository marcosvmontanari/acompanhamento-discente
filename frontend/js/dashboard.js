document.addEventListener('DOMContentLoaded', function () {
    if (!garantirAutenticacao()) {
        return;
    }

    const linksMenu = Array.from(document.querySelectorAll('#menuDashboard .menu-link'))
        .filter(link => link.style.display !== 'none');

    linksMenu.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();

            const pagina = this.getAttribute('data-page');
            const texto = this.textContent.trim();

            carregarPagina(pagina, texto);
            marcarMenuAtivo(this);
        });
    });

    const primeiroLink = linksMenu[0];
    if (primeiroLink) {
        primeiroLink.click();
    }
});

async function carregarPagina(pagina, tituloPagina = '') {
    const conteudo = document.getElementById('conteudoDinamico');
    const titulo = document.getElementById('tituloDashboard');

    try {
        const resposta = await fetch(`/pages/${pagina}`);
        const html = await resposta.text();

        conteudo.innerHTML = html;

        if (tituloPagina) {
            titulo.textContent = tituloPagina;
        }

        executarScriptsDoConteudo(conteudo);
    } catch (error) {
        console.error('Erro ao carregar página:', error);

        conteudo.innerHTML = `
            <div class="alerta alerta-erro">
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

function marcarMenuAtivo(linkAtivo) {
    const links = document.querySelectorAll('#menuDashboard .menu-link');
    links.forEach(link => link.classList.remove('active'));
    linkAtivo.classList.add('active');
}