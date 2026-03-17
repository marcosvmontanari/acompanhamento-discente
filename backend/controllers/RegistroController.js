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

            res.status(200).json({
                sucesso: true,
                aluno,
                dados: registros
            });
        } catch (error) {
            console.error('Erro ao listar registros do aluno:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao listar registros do aluno',
                erro: error.message
            });
        }
    }

    static async cadastrar(req, res) {
        try {
            const { aluno_id, usuario_id, titulo, descricao, periodo } = req.body;

            if (!aluno_id || !usuario_id || !descricao || !periodo) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'aluno_id, usuario_id, descricao e periodo são obrigatórios.'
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
                usuario_id,
                titulo,
                descricao,
                periodo: String(periodo)
            });

            res.status(201).json({
                sucesso: true,
                mensagem: 'Registro de acompanhamento cadastrado com sucesso.',
                idInserido: resultado.insertId
            });
        } catch (error) {
            console.error('Erro ao cadastrar registro:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao cadastrar registro',
                erro: error.message
            });
        }
    }

    static async editar(req, res) {
        try {
            const { id } = req.params;
            const { usuario_id, titulo, descricao, periodo, status } = req.body;

            if (!usuario_id || !descricao || !periodo || !status) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'usuario_id, descricao, periodo e status são obrigatórios.'
                });
            }

            if (!['1', '2'].includes(String(periodo))) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'O período deve ser 1 ou 2.'
                });
            }

            if (!['ABERTO', 'CONCLUIDO'].includes(String(status))) {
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

            await RegistroModel.editar(id, {
                usuario_id,
                titulo,
                descricao,
                periodo: String(periodo),
                status: String(status)
            });

            res.status(200).json({
                sucesso: true,
                mensagem: 'Registro atualizado com sucesso.'
            });
        } catch (error) {
            console.error('Erro ao editar registro:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao editar registro',
                erro: error.message
            });
        }
    }

}

module.exports = RegistroController;