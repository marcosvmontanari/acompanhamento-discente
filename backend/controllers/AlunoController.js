const AlunoModel = require('../models/AlunoModel');
const RegistroModel = require('../models/RegistroModel');

class AlunoController {

    static async listar(req, res) {
        try {
            const alunos = await AlunoModel.listarTodos();

            res.status(200).json({
                sucesso: true,
                dados: alunos
            });
        } catch (error) {
            console.error('Erro ao listar alunos:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao listar alunos',
                erro: error.message
            });
        }
    }

    static async buscarPorId(req, res) {
        try {
            const { id } = req.params;

            const aluno = await AlunoModel.buscarPorId(id);

            if (!aluno) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Aluno não encontrado.'
                });
            }

            res.status(200).json({
                sucesso: true,
                dados: aluno
            });
        } catch (error) {
            console.error('Erro ao buscar aluno por ID:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao buscar aluno',
                erro: error.message
            });
        }
    }

    static async buscarDetalhes(req, res) {
        try {
            const { id } = req.params;

            const aluno = await AlunoModel.buscarPorId(id);

            if (!aluno) {
                return res.status(404).json({
                    sucesso: false,
                    mensagem: 'Aluno não encontrado.'
                });
            }

            const registros = await RegistroModel.listarPorAluno(id);

            res.status(200).json({
                sucesso: true,
                dados: {
                    aluno,
                    registros
                }
            });
        } catch (error) {
            console.error('Erro ao buscar detalhes do aluno:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao buscar detalhes do aluno',
                erro: error.message
            });
        }
    }

    static async cadastrar(req, res) {
        try {
            const { nome, curso, turma, foto } = req.body;

            if (!nome || !curso || !turma) {
                return res.status(400).json({
                    sucesso: false,
                    mensagem: 'Nome, curso e turma são obrigatórios.'
                });
            }

            const resultado = await AlunoModel.cadastrar({
                nome,
                curso,
                turma,
                foto
            });

            res.status(201).json({
                sucesso: true,
                mensagem: 'Aluno cadastrado com sucesso.',
                idInserido: resultado.insertId
            });
        } catch (error) {
            console.error('Erro ao cadastrar aluno:', error);

            res.status(500).json({
                sucesso: false,
                mensagem: 'Erro ao cadastrar aluno',
                erro: error.message
            });
        }
    }

}

module.exports = AlunoController;