const studentService = require('../services/studentService');
const AttendanceService = require('../services/attendanceService');

const attendanceService = new AttendanceService(studentService);

class AttendanceController {
  markAttendance(req, res) {
    try {
      const { studentId, status, date } = req.body;
      const result = attendanceService.markAttendance(studentId, status, date);
      
      if (!result.success) {
        return res.status(404).json({ error: result.error });
      }
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getStudentAttendance(req, res) {
    try {
      const attendance = attendanceService.getStudentAttendance(req.params.studentId);
      
      if (!attendance) {
        return res.status(404).json({ error: 'Student not found' });
      }
      
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getClassAttendance(req, res) {
    try {
      const attendance = attendanceService.getClassAttendance(req.params.classId);
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  getAttendanceByDate(req, res) {
    try {
      const attendance = attendanceService.getAttendanceByDate(req.params.date);
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new AttendanceController();