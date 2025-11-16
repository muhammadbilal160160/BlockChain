const classService = require('../services/classService');
const departmentService = require('../services/departmentService');
const studentService = require('../services/studentService');

class ClassController {
  createClass(req, res) {
    try {
      const { id, name, departmentId } = req.body;
      const dept = departmentService.getDepartmentById(departmentId);
      
      if (!dept) {
        return res.status(404).json({ error: 'Department not found' });
      }
      
      const result = classService.createClass(id, name, departmentId, dept.chain);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getAllClasses(req, res) {
    try {
      const classes = classService.getAllClasses();
      res.json(classes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getClassesByDepartment(req, res) {
    try {
      const classes = classService.getClassesByDepartment(req.params.deptId);
      res.json(classes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getClassById(req, res) {
    try {
      const cls = classService.getClassById(req.params.id);
      
      if (!cls) {
        return res.status(404).json({ error: 'Class not found or deleted' });
      }
      
      res.json(cls);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  updateClass(req, res) {
    try {
      const { name } = req.body;
      const cls = classService.updateClass(req.params.id, name);
      
      if (!cls) {
        return res.status(404).json({ error: 'Class not found' });
      }
      
      res.json({ success: true, class: cls });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  deleteClass(req, res) {
    try {
      // Check if class has active students
      const classStudents = studentService.getStudentsByClass(req.params.id);
      const hasActiveStudents = classStudents.length > 0;
      
      const result = classService.deleteClass(req.params.id, hasActiveStudents);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  validateClassChain(req, res) {
    try {
      const isValid = classService.validateClassChain(req.params.id);
      
      if (isValid === null) {
        return res.status(404).json({ error: 'Class not found' });
      }
      
      res.json({ valid: isValid });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  searchClasses(req, res) {
    try {
      const results = classService.searchClasses(req.params.query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new ClassController();