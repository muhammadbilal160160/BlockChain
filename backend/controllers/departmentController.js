const departmentService = require('../services/departmentService');
const classService = require('../services/classService');

class DepartmentController {
  createDepartment(req, res) {
    try {
      const { id, name } = req.body;
      const department = departmentService.createDepartment(id, name);
      res.json({ success: true, department });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getAllDepartments(req, res) {
    try {
      const departments = departmentService.getAllDepartments();
      res.json(departments);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getDepartmentById(req, res) {
    try {
      const dept = departmentService.getDepartmentById(req.params.id);
      
      if (!dept) {
        return res.status(404).json({ error: 'Department not found or deleted' });
      }
      
      res.json(dept);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  updateDepartment(req, res) {
    try {
      const { name } = req.body;
      const dept = departmentService.updateDepartment(req.params.id, name);
      
      if (!dept) {
        return res.status(404).json({ error: 'Department not found' });
      }
      
      res.json({ success: true, department: dept });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  deleteDepartment(req, res) {
    try {
      // Check if department has active classes
      const deptClasses = classService.getClassesByDepartment(req.params.id);
      const hasActiveClasses = deptClasses.length > 0;
      
      const result = departmentService.deleteDepartment(req.params.id, hasActiveClasses);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  validateDepartmentChain(req, res) {
    try {
      const isValid = departmentService.validateDepartmentChain(req.params.id);
      
      if (isValid === null) {
        return res.status(404).json({ error: 'Department not found' });
      }
      
      res.json({ valid: isValid });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  searchDepartments(req, res) {
    try {
      const results = departmentService.searchDepartments(req.params.query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new DepartmentController();