const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const classController = require('../controllers/classController');
const studentController = require('../controllers/studentController');

router.get('/departments/:query', departmentController.searchDepartments.bind(departmentController));
router.get('/classes/:query', classController.searchClasses.bind(classController));
router.get('/students/:query', studentController.searchStudents.bind(studentController));

module.exports = router;