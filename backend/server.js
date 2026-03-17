const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/db');
const alunosRoutes = require('./routes/alunosRoutes');
const registrosRoutes = require('./routes/registrosRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/alunos', alunosRoutes);
app.use('/registros', registrosRoutes);

// Servir arquivos estáticos do frontend
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
});

app.get('/teste-banco', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1 + 1 AS resultado');
        res.json({
            sucesso: true,
            mensagem: 'Conexão com o banco funcionando!',
            resultado: rows[0].resultado
        });
    } catch (error) {
        console.error('Erro ao conectar com o banco:', error);
        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao conectar com o banco',
            erro: error.message
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});