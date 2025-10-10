const express = require('express');
const router = express.Router();
const courtsController = require('../controllers/courtsController');


router.get('/', courtsController.getAllCourts);
router.get('/type/:type', courtsController.getCourtsByType);
router.get('/:id', courtsController.getCourtById);
router.post('/', courtsController.createCourt);
router.patch('/:id/book', courtsController.bookCourt);
router.delete('/:id', courtsController.deleteCourt);

module.exports = router;
