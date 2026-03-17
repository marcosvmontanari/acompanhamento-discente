const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/AuthController');
const { verificarToken } = require('../middleware/authMiddleware');

router.post('/login', AuthController.login);
router.get('/me', verificarToken, AuthController.me);

module.exports = router;