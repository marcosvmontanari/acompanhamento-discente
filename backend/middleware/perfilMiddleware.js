function permitirPerfis(...perfisPermitidos) {
    return (req, res, next) => {
        try {
            const usuario = req.usuario;

            if (!usuario) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: 'Usuário não autenticado.'
                });
            }

            const tipoUsuario = String(usuario.tipo || '').trim().toUpperCase();
            const perfisNormalizados = perfisPermitidos.map(perfil =>
                String(perfil).trim().toUpperCase()
            );

            if (!perfisNormalizados.includes(tipoUsuario)) {
                return res.status(403).json({
                    sucesso: false,
                    mensagem: 'Você não tem permissão para acessar este recurso.'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao validar perfil de acesso.',
                erro: error.message
            });
        }
    };
}

module.exports = {
    permitirPerfis
};