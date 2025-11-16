const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');

router.post('/', departmentController.createDepartment.bind(departmentController));
router.get('/', departmentController.getAllDepartments.bind(departmentController));
router.get('/:id', departmentController.getDepartmentById.bind(departmentController));
router.put('/:id', departmentController.updateDepartment.bind(departmentController));
router.delete('/:id', departmentController.deleteDepartment.bind(departmentController));
router.get('/:id/validate', departmentController.validateDepartmentChain.bind(departmentController));

module.exports = router;