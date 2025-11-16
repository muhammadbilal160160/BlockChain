const express = require('express');
const router = express.Router();
const departmentService = require('../services/departmentService');
const classService = require('../services/classService');
const studentService = require('../services/studentService');

router.get('/all', (req, res) => {
  try {
    const validation = {
      departments: {},
      classes: {},
      students: {}
    };
    
    Object.keys(departmentService.departments).forEach(id => {
      validation.departments[id] = departmentService.departments[id].chain.isChainValid();
    });
    
    Object.keys(classService.classes).forEach(id => {
      validation.classes[id] = classService.classes[id].chain.isChainValid();
    });
    
    Object.keys(studentService.students).forEach(id => {
      validation.students[id] = studentService.students[id].chain.isChainValid();
    });
    
    res.json(validation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;