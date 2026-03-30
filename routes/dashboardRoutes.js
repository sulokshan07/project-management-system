const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken } = require('../middlewares/auth');

router.get('/', verifyToken, dashboardController.getDashboardStats);

module.exports = router;
