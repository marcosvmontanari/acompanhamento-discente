const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Token não informado.'
            });
        }

        const [tipo, token] = authHeader.split(' ');

        if (tipo !== 'Bearer' || !token) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Token inválido.'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'acompanhamento_discente_secret'
        );

        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            sucesso: false,
            mensagem: 'Sessão expirada ou token inválido.'
        });
    }
}

module.exports = {
    verificarToken
};