const RegistroModel = require('../models/RegistroModel');
const AlunoModel = require('../models/AlunoModel');

class RegistroController {
    static async listarPorAluno(req, res) {
        try {
            const { alunoId } = req.params;

            const aluno = await AlunoModel.buscarPorId(alunoId);

            if (!aluno) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Aluno não encontrado.'
                });
            }

            const registros = await RegistroModel.listarPorAluno(alunoId);

            return res.status(200).json({
                sucesso: true,
                aluno,
                dados: registros
            });
        } catch (error) {
            console.error('Erro ao listar registros do aluno:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao listar registros do aluno',
                erro: error.message
            });
        }
    }

    static async cadastrar(req, res) {
        try {
            const { aluno_id, titulo, descricao, periodo } = req.body;
            const usuarioLogado = req.usuario;

            if (!usuarioLogado) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: 'Usuário não autenticado.'
                });
            }

            if (!aluno_id || !descricao || !periodo) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'aluno_id, descricao e periodo são obrigatórios.'
                });
            }

            if (!['1', '2'].includes(String(periodo))) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O período deve ser 1 ou 2.'
                });
            }

            const aluno = await AlunoModel.buscarPorId(aluno_id);

            if (!aluno) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Aluno não encontrado.'
                });
            }

            const resultado = await RegistroModel.cadastrar({
                aluno_id,
                usuario_id: usuarioLogado.id,
                titulo,
                descricao,
                periodo: String(periodo)
            });

            return res.status(201).json({
                sucesso: true,
                mensagem: 'Registro de acompanhamento cadastrado com sucesso.',
                idInserido: resultado.insertId
            });
        } catch (error) {
            console.error('Erro ao cadastrar registro:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao cadastrar registro',
                erro: error.message
            });
        }
    }

    static async editar(req, res) {
        try {
            const { id } = req.params;
            const { titulo, descricao, periodo, status } = req.body;
            const usuarioLogado = req.usuario;

            if (!usuarioLogado) {
                return res.status(401).json({
                    sucesso: false,
                    mensagem: 'Usuário não autenticado.'
                });
            }

            if (!descricao || !periodo || !status) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'descricao, periodo e status são obrigatórios.'
                });
            }

            if (!['1', '2'].includes(String(periodo))) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O período deve ser 1 ou 2.'
                });
            }

            const statusNormalizado = String(status).trim().toUpperCase();

            if (!['ABERTO', 'CONCLUIDO'].includes(statusNormalizado)) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O status deve ser ABERTO ou CONCLUIDO.'
                });
            }

            const registro = await RegistroModel.buscarPorId(id);

            if (!registro) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Registro não encontrado.'
                });
            }

            const tipoUsuario = String(usuarioLogado.tipo || '').toUpperCase();

            const podeEditar =
                tipoUsuario === 'PEDAGOGICO' ||
                tipoUsuario === 'COORDENACAO' ||
                (tipoUsuario === 'DOCENTE' && Number(registro.usuario_id) === Number(usuarioLogado.id));

            if (!podeEditar) {
                return res.status(403).json({
                    sucesso: false,
                    mensagem: 'Você não tem permissão para editar este registro.'
                });
            }

            const estaTentandoConcluir = statusNormalizado === 'CONCLUIDO';

            if (estaTentandoConcluir && !['PEDAGOGICO', 'COORDENACAO'].includes(tipoUsuario)) {
                return res.status(403).json({
                    sucesso: false,
                    mensagem: 'Somente PEDAGOGICO e COORDENACAO podem concluir registros.'
                });
            }

            await RegistroModel.editar(id, {
                usuario_id: usuarioLogado.id,
                titulo,
                descricao,
                periodo: String(periodo),
                status: statusNormalizado
            });

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Registro atualizado com sucesso.'
            });
        } catch (error) {
            console.error('Erro ao editar registro:', error);

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao editar registro',
                erro: error.message
            });
        }
    }
}

module.exports = RegistroController;