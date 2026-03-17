const db = require('../config/db');

class RegistroModel {
    static async listarPorAluno(alunoId) {
        const [rows] = await db.query(`
            SELECT 
                r.id,
                r.aluno_id,
                r.usuario_id,
                r.titulo,
                r.descricao,
                r.periodo,
                r.status,
                r.criado_em,
                r.atualizado_em,
                u.nome AS usuario
            FROM registros_acompanhamento r
            JOIN usuarios u ON r.usuario_id = u.id
            WHERE r.aluno_id = ?
            ORDER BY r.criado_em DESC
        `, [alunoId]);

        return rows;
    }

    static async buscarPorId(id) {
        const [rows] = await db.query(`
            SELECT 
                id,
                aluno_id,
                usuario_id,
                titulo,
                descricao,
                periodo,
                status,
                criado_em,
                atualizado_em
            FROM registros_acompanhamento
            WHERE id = ?
            LIMIT 1
        `, [id]);

        return rows[0] || null;
    }

    static async obterProximaVersao(registroId) {
        const [rows] = await db.query(`
            SELECT COALESCE(MAX(versao), 0) + 1 AS proximaVersao
            FROM historico_registros
            WHERE registro_id = ?
        `, [registroId]);

        return rows[0].proximaVersao;
    }

    static async cadastrar(dados) {
        const { aluno_id, usuario_id, titulo, descricao, periodo } = dados;

        const [result] = await db.query(`
            INSERT INTO registros_acompanhamento
            (aluno_id, usuario_id, titulo, descricao, periodo)
            VALUES (?, ?, ?, ?, ?)
        `, [aluno_id, usuario_id, titulo || null, descricao, periodo]);

        const registroId = result.insertId;

        await db.query(`
            INSERT INTO historico_registros
            (registro_id, usuario_id, versao, titulo, descricao, periodo, status, acao)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            registroId,
            usuario_id,
            1,
            titulo || null,
            descricao,
            periodo,
            'ABERTO',
            'CRIACAO'
        ]);

        return result;
    }

    static async editar(id, dados) {
        const { usuario_id, titulo, descricao, periodo, status } = dados;

        await db.query(`
            UPDATE registros_acompanhamento
            SET
                titulo = ?,
                descricao = ?,
                periodo = ?,
                status = ?,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [titulo || null, descricao, periodo, status, id]);

        const proximaVersao = await this.obterProximaVersao(id);

        await db.query(`
            INSERT INTO historico_registros
            (registro_id, usuario_id, versao, titulo, descricao, periodo, status, acao)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            id,
            usuario_id,
            proximaVersao,
            titulo || null,
            descricao,
            periodo,
            status,
            'EDICAO'
        ]);

        return true;
    }
}

module.exports = RegistroModel;