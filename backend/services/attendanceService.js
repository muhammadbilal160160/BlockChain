class AttendanceService {
  constructor(studentService) {
    this.studentService = studentService;
  }

  markAttendance(studentId, status, date) {
    const student = this.studentService.students[studentId];
    
    if (!student) {
      return { success: false, error: 'Student not found' };
    }
    
    student.chain.addBlock({
      type: 'attendance',
      studentId,
      studentName: student.name,
      rollNo: student.rollNo,
      departmentId: student.departmentId,
      classId: student.classId,
      status,
      date: date || new Date().toISOString().split('T')[0]
    });
    
    return { success: true, message: 'Attendance marked' };
  }

  getStudentAttendance(studentId) {
    const student = this.studentService.students[studentId];
    if (!student) return null;
    
    const attendanceBlocks = student.chain.getChain().filter(
      block => block.transactions.type === 'attendance'
    );
    
    return attendanceBlocks;
  }

  getClassAttendance(classId) {
    const classStudents = Object.values(this.studentService.students)
      .filter(s => s.classId === classId);
    
    const attendance = [];
    
    classStudents.forEach(student => {
      const blocks = student.chain.getChain().filter(
        b => b.transactions.type === 'attendance'
      );
      attendance.push(...blocks);
    });
    
    return attendance;
  }

  getAttendanceByDate(date) {
    const attendance = [];
    
    Object.values(this.studentService.students).forEach(student => {
      const blocks = student.chain.getChain().filter(
        b => b.transactions.type === 'attendance' && b.transactions.date === date
      );
      attendance.push(...blocks);
    });
    
    return attendance;
  }
}

module.exports = AttendanceService;