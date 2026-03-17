const express = require('express');
const router = express.Router();

const AlunoController = require('../controllers/AlunoController');

router.get('/', AlunoController.listar);
router.get('/:id/detalhes', AlunoController.buscarDetalhes);
router.get('/:id', AlunoController.buscarPorId);
router.post('/', AlunoController.cadastrar);

module.exports = router;