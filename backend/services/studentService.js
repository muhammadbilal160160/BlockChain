const Blockchain = require('../blockchain/Blockchain');

class StudentService {
  constructor() {
    this.students = {};
  }

  createStudent(id, name, rollNo, departmentId, classId, classChain) {
    if (!classChain) {
      return { success: false, error: 'Class not found' };
    }
    
    const studentChain = new Blockchain(
      {
        type: 'student',
        id,
        name,
        rollNo,
        departmentId,
        classId,
        status: 'active'
      },
      classChain.getLatestBlock().hash
    );
    
    this.students[id] = { id, name, rollNo, departmentId, classId, chain: studentChain };
    return { success: true, student: this.students[id] };
  }

  getAllStudents() {
    return Object.values(this.students).filter(student => {
      const latestBlock = student.chain.getLatestBlock();
      return latestBlock.transactions.status !== 'deleted';
    });
  }

  getStudentsByClass(classId) {
    return this.getAllStudents().filter(s => s.classId === classId);
  }

  getStudentById(id) {
    const student = this.students[id];
    if (!student) return null;
    
    const latestBlock = student.chain.getLatestBlock();
    if (latestBlock.transactions.status === 'deleted') {
      return null;
    }
    
    return student;
  }

  getStudentChain(id) {
    const student = this.students[id];
    if (!student) return null;
    
    return student.chain.getChain();
  }

  updateStudent(id, name, rollNo) {
    const student = this.students[id];
    if (!student) return null;
    
    student.name = name;
    student.rollNo = rollNo;
    student.chain.addBlock({
      type: 'student',
      id,
      name,
      rollNo,
      departmentId: student.departmentId,
      classId: student.classId,
      status: 'updated'
    });
    
    return student;
  }

  deleteStudent(id) {
    const student = this.students[id];
    if (!student) return { success: false, error: 'Student not found' };
    
    student.chain.addBlock({
      type: 'student',
      id,
      status: 'deleted'
    });
    
    return { success: true, message: 'Student deleted' };
  }

  validateStudentChain(id) {
    const student = this.students[id];
    if (!student) return null;
    
    return student.chain.isChainValid();
  }

  searchStudents(query) {
    return this.getAllStudents().filter(s =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(query.toLowerCase())
    );
  }
}

module.exports = new StudentService();