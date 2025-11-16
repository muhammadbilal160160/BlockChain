const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.post('/', attendanceController.markAttendance.bind(attendanceController));
router.get('/student/:studentId', attendanceController.getStudentAttendance.bind(attendanceController));
router.get('/class/:classId', attendanceController.getClassAttendance.bind(attendanceController));
router.get('/date/:date', attendanceController.getAttendanceByDate.bind(attendanceController));

module.exports = router;