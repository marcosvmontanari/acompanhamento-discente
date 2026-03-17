const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UsuarioModel = require('../models/UsuarioModel');

class AuthController {
    static async login(req, res) {
        try {
            const { email, senha } = req.body;

            if (!email || !senha) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'E-mail e senha são obrigatórios.'
                });
            }

            const emailNormalizado = String(email).trim().toLowerCase();
            const usuario = await UsuarioModel.buscarPorEmail(emailNormalizado);

            if (!usuario) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: 'E-mail ou senha inválidos.'
                });
            }

            let senhaValida = false;

            if (usuario.senha && usuario.senha.startsWith('$2')) {
                senhaValida = await bcrypt.compare(senha, usuario.senha);
            } else {
                senhaValida = senha === usuario.senha;
            }

            if (!senhaValida) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: 'E-mail ou senha inválidos.'
                });
            }

            const token = jwt.sign(
                {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    tipo: usuario.tipo
                },
                process.env.JWT_SECRET || 'acompanhamento_discente_secret',
                { expiresIn: '8h' }
            );

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Login realizado com sucesso.',
                token,
                usuario: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    tipo: usuario.tipo
                }
            });
        } catch (error) {
            console.error('Erro ao realizar login:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro interno ao realizar login.',
                erro: error.message
            });
        }
    }

    static async me(req, res) {
        return res.status(200).json({
            sucesso: true,
            usuario: req.usuario
        });
    }
}

module.exports = AuthController;