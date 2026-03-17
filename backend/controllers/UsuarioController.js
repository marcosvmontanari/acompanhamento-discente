const UsuarioModel = require('../models/UsuarioModel');

class UsuarioController {
    static async listar(req, res) {
        try {
            const usuarios = await UsuarioModel.listarTodos();

            return res.status(200).json({
                sucesso: true,
                dados: usuarios
            });
        } catch (error) {
            console.error('Erro ao listar usuários:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao listar usuários.',
                erro: error.message
            });
        }
    }

    static async cadastrar(req, res) {
        try {
            const { nome, email, tipo, senha } = req.body;

            if (!nome || !email || !tipo) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Nome, e-mail e tipo são obrigatórios.'
                });
            }

            const tiposPermitidos = ['DOCENTE', 'PEDAGOGICO', 'COORDENACAO'];
            const tipoNormalizado = String(tipo).trim().toUpperCase();
            const emailNormalizado = String(email).trim().toLowerCase();
            const nomeNormalizado = String(nome).trim();
            const senhaFinal = senha ? String(senha).trim() : '123456';

            if (!tiposPermitidos.includes(tipoNormalizado)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Tipo de usuário inválido.'
                });
            }

            const usuarioExistente = await UsuarioModel.buscarPorEmail(emailNormalizado);

            if (usuarioExistente) {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: 'Já existe um usuário com este e-mail.'
                });
            }

            const resultado = await UsuarioModel.cadastrar({
                nome: nomeNormalizado,
                email: emailNormalizado,
                senha: senhaFinal,
                tipo: tipoNormalizado,
                ativo: true
            });

            return res.status(201).json({
                sucesso: true,
                mensagem: 'Usuário cadastrado com sucesso.',
                idInserido: resultado.insertId
            });
        } catch (error) {
            console.error('Erro ao cadastrar usuário:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao cadastrar usuário.',
                erro: error.message
            });
        }
    }

    static async atualizar(req, res) {
        try {
            const { id } = req.params;
            const { nome, email, tipo } = req.body;

            if (!nome || !email || !tipo) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Nome, e-mail e tipo são obrigatórios.'
                });
            }

            const usuario = await UsuarioModel.buscarPorId(id);

            if (!usuario) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Usuário não encontrado.'
                });
            }

            const tiposPermitidos = ['DOCENTE', 'PEDAGOGICO', 'COORDENACAO'];
            const tipoNormalizado = String(tipo).trim().toUpperCase();
            const emailNormalizado = String(email).trim().toLowerCase();
            const nomeNormalizado = String(nome).trim();

            if (!tiposPermitidos.includes(tipoNormalizado)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Tipo de usuário inválido.'
                });
            }

            const usuarioMesmoEmail = await UsuarioModel.buscarPorEmail(emailNormalizado);

            if (usuarioMesmoEmail && Number(usuarioMesmoEmail.id) !== Number(id)) {
                return res.status(409).json({
                    sucesso: false,
                    mensagem: 'Já existe outro usuário com este e-mail.'
                });
            }

            await UsuarioModel.atualizar(id, {
                nome: nomeNormalizado,
                email: emailNormalizado,
                tipo: tipoNormalizado
            });

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Usuário atualizado com sucesso.'
            });
        } catch (error) {
            console.error('Erro ao atualizar usuário:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao atualizar usuário.',
                erro: error.message
            });
        }
    }

    static async alterarStatus(req, res) {
        try {
            const { id } = req.params;
            const { ativo } = req.body;

            const usuario = await UsuarioModel.buscarPorId(id);

            if (!usuario) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Usuário não encontrado.'
                });
            }

            await UsuarioModel.atualizarStatus(id, Boolean(ativo));

            return res.status(200).json({
                sucesso: true,
                mensagem: `Usuário ${ativo ? 'ativado' : 'inativado'} com sucesso.`
            });
        } catch (error) {
            console.error('Erro ao alterar status do usuário:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao alterar status do usuário.',
                erro: error.message
            });
        }
    }

    static async redefinirSenha(req, res) {
        try {
            const { id } = req.params;

            const usuario = await UsuarioModel.buscarPorId(id);

            if (!usuario) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Usuário não encontrado.'
                });
            }

            await UsuarioModel.atualizarSenha(id, '123456');

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Senha redefinida com sucesso para 123456.'
            });
        } catch (error) {
            console.error('Erro ao redefinir senha do usuário:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao redefinir senha do usuário.',
                erro: error.message
            });
        }
    }
}

module.exports = UsuarioController;