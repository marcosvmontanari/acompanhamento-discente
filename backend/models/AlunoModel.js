const db = require('../config/db');

class AlunoModel {

    static async listarTodos() {
        const [rows] = await db.query(`
            SELECT 
                id,
                nome,
                curso,
                turma,
                foto,
                criado_em
            FROM alunos
            WHERE ativo = TRUE
            ORDER BY nome
        `);

        return rows;
    }

    static async buscarPorId(id) {
        const [rows] = await db.query(`
            SELECT 
                id,
                nome,
                curso,
                turma,
                foto,
                criado_em,
                atualizado_em
            FROM alunos
            WHERE id = ? AND ativo = TRUE
            LIMIT 1
        `, [id]);

        return rows[0] || null;
    }

    static async cadastrar(dados) {
        const { nome, curso, turma, foto } = dados;

        const [result] = await db.query(`
            INSERT INTO alunos (nome, curso, turma, foto)
            VALUES (?, ?, ?, ?)
        `, [nome, curso, turma, foto || null]);

        return result;
    }

}

module.exports = AlunoModel;