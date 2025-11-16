const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');

router.post('/', classController.createClass.bind(classController));
router.get('/', classController.getAllClasses.bind(classController));
router.get('/department/:deptId', classController.getClassesByDepartment.bind(classController));
router.get('/:id', classController.getClassById.bind(classController));
router.put('/:id', classController.updateClass.bind(classController));
router.delete('/:id', classController.deleteClass.bind(classController));
router.get('/:id/validate', classController.validateClassChain.bind(classController));

module.exports = router;