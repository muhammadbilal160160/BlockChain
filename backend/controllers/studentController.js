const studentService = require('../services/studentService');
const classService = require('../services/classService');

class StudentController {
  createStudent(req, res) {
    try {
      const { id, name, rollNo, departmentId, classId } = req.body;
      const cls = classService.getClassById(classId);
      
      if (!cls) {
        return res.status(404).json({ error: 'Class not found' });
      }
      
      const result = studentService.createStudent(
        id, name, rollNo, departmentId, classId, cls.chain
      );
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getAllStudents(req, res) {
    try {
      const students = studentService.getAllStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getStudentsByClass(req, res) {
    try {
      const students = studentService.getStudentsByClass(req.params.classId);
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getStudentById(req, res) {
    try {
      const student = studentService.getStudentById(req.params.id);
      
      if (!student) {
        return res.status(404).json({ error: 'Student not found or deleted' });
      }
      
      res.json(student);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getStudentChain(req, res) {
    try {
      const chain = studentService.getStudentChain(req.params.id);
      
      if (!chain) {
        return res.status(404).json({ error: 'Student not found' });
      }
      
      res.json({ chain });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  updateStudent(req, res) {
    try {
      const { name, rollNo } = req.body;
      const student = studentService.updateStudent(req.params.id, name, rollNo);
      
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }
      
      res.json({ success: true, student });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  deleteStudent(req, res) {
    try {
      const result = studentService.deleteStudent(req.params.id);
      
      if (!result.success) {
        return res.status(404).json({ error: result.error });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  validateStudentChain(req, res) {
    try {
      const isValid = studentService.validateStudentChain(req.params.id);
      
      if (isValid === null) {
        return res.status(404).json({ error: 'Student not found' });
      }
      
      res.json({ valid: isValid });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  searchStudents(req, res) {
    try {
      const results = studentService.searchStudents(req.params.query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new StudentController();