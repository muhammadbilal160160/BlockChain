const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

router.post('/', studentController.createStudent.bind(studentController));
router.get('/', studentController.getAllStudents.bind(studentController));
router.get('/class/:classId', studentController.getStudentsByClass.bind(studentController));
router.get('/:id', studentController.getStudentById.bind(studentController));
router.get('/:id/chain', studentController.getStudentChain.bind(studentController));
router.put('/:id', studentController.updateStudent.bind(studentController));
router.delete('/:id', studentController.deleteStudent.bind(studentController));
router.get('/:id/validate', studentController.validateStudentChain.bind(studentController));

module.exports = router;