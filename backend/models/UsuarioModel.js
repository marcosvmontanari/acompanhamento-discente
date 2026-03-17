const db = require('../config/db');

class UsuarioModel {
    static async buscarPorEmail(email) {
        const [rows] = await db.query(`
            SELECT
                id,
                nome,
                email,
                senha,
                tipo,
                ativo,
                criado_em,
                atualizado_em
            FROM usuarios
            WHERE email = ?
            LIMIT 1
        `, [email]);

        return rows[0] || null;
    }

    static async buscarPorId(id) {
        const [rows] = await db.query(`
            SELECT
                id,
                nome,
                email,
                tipo,
                ativo,
                criado_em,
                atualizado_em
            FROM usuarios
            WHERE id = ?
            LIMIT 1
        `, [id]);

        return rows[0] || null;
    }

    static async listarTodos() {
        const [rows] = await db.query(`
            SELECT
                id,
                nome,
                email,
                tipo,
                ativo,
                criado_em,
                atualizado_em
            FROM usuarios
            ORDER BY nome ASC
        `);

        return rows;
    }

    static async cadastrar({ nome, email, senha, tipo, ativo = true }) {
        const [result] = await db.query(`
            INSERT INTO usuarios
            (nome, email, senha, tipo, ativo)
            VALUES (?, ?, ?, ?, ?)
        `, [nome, email, senha, tipo, ativo]);

        return result;
    }

    static async atualizar(id, { nome, email, tipo }) {
        const [result] = await db.query(`
            UPDATE usuarios
            SET
                nome = ?,
                email = ?,
                tipo = ?,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [nome, email, tipo, id]);

        return result;
    }

    static async atualizarStatus(id, ativo) {
        const [result] = await db.query(`
            UPDATE usuarios
            SET
                ativo = ?,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [ativo, id]);

        return result;
    }

    static async atualizarSenha(id, senha) {
        const [result] = await db.query(`
            UPDATE usuarios
            SET
                senha = ?,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [senha, id]);

        return result;
    }
}

module.exports = UsuarioModel;