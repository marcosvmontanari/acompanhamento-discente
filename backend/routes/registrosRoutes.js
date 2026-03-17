const express = require('express');
const router = express.Router();

const RegistroController = require('../controllers/RegistroController');

router.get('/aluno/:alunoId', RegistroController.listarPorAluno);
router.post('/', RegistroController.cadastrar);
router.put('/:id', RegistroController.editar);

module.exports = router;