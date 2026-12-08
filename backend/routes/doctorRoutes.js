const router = require('express').Router();
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const doctors = require('../controllers/doctorController');
router.get('/', doctors.listDoctors);
router.patch('/:id', authGuard, authorize('doctor'), doctors.toggleAvailability);
module.exports = router;
