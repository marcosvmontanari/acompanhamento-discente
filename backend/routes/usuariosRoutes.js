const express = require('express');
const router = express.Router();

const UsuarioController = require('../controllers/UsuarioController');
const { permitirPerfis } = require('../middleware/perfilMiddleware');

router.use(permitirPerfis('COORDENACAO'));

router.get('/', UsuarioController.listar);
router.post('/', UsuarioController.cadastrar);
router.put('/:id', UsuarioController.atualizar);
router.patch('/:id/status', UsuarioController.alterarStatus);
router.patch('/:id/redefinir-senha', UsuarioController.redefinirSenha);

module.exports = router;