const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Blockchain = require('./blockchain/Blockchain');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory storage
const departments = {};
const classes = {};
const students = {};

// Helper to get active items only
const getActive = (obj) => {
  return Object.values(obj).filter(item => {
    const latestBlock = item.chain.getLatestBlock();
    return latestBlock.transactions.status !== 'deleted';
  });
};

// DEPARTMENT ROUTES
app.post('/api/departments', (req, res) => {
  const { id, name } = req.body;
  const deptChain = new Blockchain({
    type: 'department',
    id,
    name,
    status: 'active'
  });
  departments[id] = { id, name, chain: deptChain };
  res.json({ success: true, department: departments[id] });
});

app.get('/api/departments', (req, res) => {
  res.json(getActive(departments));
});

app.get('/api/departments/:id', (req, res) => {
  const dept = departments[req.params.id];
  if (!dept) return res.status(404).json({ error: 'Not found' });
  
  const latestBlock = dept.chain.getLatestBlock();
  if (latestBlock.transactions.status === 'deleted') {
    return res.status(404).json({ error: 'Department deleted' });
  }
  
  res.json(dept);
});

app.put('/api/departments/:id', (req, res) => {
  const dept = departments[req.params.id];
  if (!dept) return res.status(404).json({ error: 'Not found' });
  
  const { name } = req.body;
  dept.name = name;
  dept.chain.addBlock({
    type: 'department',
    id: req.params.id,
    name,
    status: 'updated'
  });
  
  res.json({ success: true, department: dept });
});

app.delete('/api/departments/:id', (req, res) => {
  const dept = departments[req.params.id];
  if (!dept) return res.status(404).json({ error: 'Not found' });
  
  // Check if department has active classes
  const deptClasses = Object.values(classes).filter(c => {
    const latestBlock = c.chain.getLatestBlock();
    return c.departmentId === req.params.id && latestBlock.transactions.status !== 'deleted';
  });
  
  if (deptClasses.length > 0) {
    return res.status(400).json({ error: 'Cannot delete department with active classes' });
  }
  
  dept.chain.addBlock({
    type: 'department',
    id: req.params.id,
    status: 'deleted'
  });
  
  res.json({ success: true, message: 'Department deleted' });
});

app.get('/api/departments/:id/validate', (req, res) => {
  const dept = departments[req.params.id];
  if (!dept) return res.status(404).json({ error: 'Not found' });
  
  res.json({ valid: dept.chain.isChainValid() });
});

// CLASS ROUTES
app.post('/api/classes', (req, res) => {
  const { id, name, departmentId } = req.body;
  const dept = departments[departmentId];
  
  if (!dept) return res.status(404).json({ error: 'Department not found' });
  
  const classChain = new Blockchain(
    {
      type: 'class',
      id,
      name,
      departmentId,
      status: 'active'
    },
    dept.chain.getLatestBlock().hash
  );
  
  classes[id] = { id, name, departmentId, chain: classChain };
  res.json({ success: true, class: classes[id] });
});

app.get('/api/classes', (req, res) => {
  res.json(getActive(classes));
});

app.get('/api/classes/department/:deptId', (req, res) => {
  const deptClasses = getActive(classes).filter(c => c.departmentId === req.params.deptId);
  res.json(deptClasses);
});

app.get('/api/classes/:id', (req, res) => {
  const cls = classes[req.params.id];
  if (!cls) return res.status(404).json({ error: 'Not found' });
  
  const latestBlock = cls.chain.getLatestBlock();
  if (latestBlock.transactions.status === 'deleted') {
    return res.status(404).json({ error: 'Class deleted' });
  }
  
  res.json(cls);
});

app.put('/api/classes/:id', (req, res) => {
  const cls = classes[req.params.id];
  if (!cls) return res.status(404).json({ error: 'Not found' });
  
  const { name } = req.body;
  cls.name = name;
  cls.chain.addBlock({
    type: 'class',
    id: req.params.id,
    name,
    departmentId: cls.departmentId,
    status: 'updated'
  });
  
  res.json({ success: true, class: cls });
});

app.delete('/api/classes/:id', (req, res) => {
  const cls = classes[req.params.id];
  if (!cls) return res.status(404).json({ error: 'Not found' });
  
  // Check if class has active students
  const classStudents = Object.values(students).filter(s => {
    const latestBlock = s.chain.getLatestBlock();
    return s.classId === req.params.id && latestBlock.transactions.status !== 'deleted';
  });
  
  if (classStudents.length > 0) {
    return res.status(400).json({ error: 'Cannot delete class with active students' });
  }
  
  cls.chain.addBlock({
    type: 'class',
    id: req.params.id,
    status: 'deleted'
  });
  
  res.json({ success: true, message: 'Class deleted' });
});

app.get('/api/classes/:id/validate', (req, res) => {
  const cls = classes[req.params.id];
  if (!cls) return res.status(404).json({ error: 'Not found' });
  
  res.json({ valid: cls.chain.isChainValid() });
});

// STUDENT ROUTES
app.post('/api/students', (req, res) => {
  const { id, name, rollNo, departmentId, classId } = req.body;
  const cls = classes[classId];
  
  if (!cls) return res.status(404).json({ error: 'Class not found' });
  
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
    cls.chain.getLatestBlock().hash
  );
  
  students[id] = { id, name, rollNo, departmentId, classId, chain: studentChain };
  res.json({ success: true, student: students[id] });
});

app.get('/api/students', (req, res) => {
  res.json(getActive(students));
});

app.get('/api/students/class/:classId', (req, res) => {
  const classStudents = getActive(students).filter(s => s.classId === req.params.classId);
  res.json(classStudents);
});

app.get('/api/students/:id', (req, res) => {
  const student = students[req.params.id];
  if (!student) return res.status(404).json({ error: 'Not found' });
  
  const latestBlock = student.chain.getLatestBlock();
  if (latestBlock.transactions.status === 'deleted') {
    return res.status(404).json({ error: 'Student deleted' });
  }
  
  res.json(student);
});

app.get('/api/students/:id/chain', (req, res) => {
  const student = students[req.params.id];
  if (!student) return res.status(404).json({ error: 'Not found' });
  
  res.json({ chain: student.chain.getChain() });
});

app.put('/api/students/:id', (req, res) => {
  const student = students[req.params.id];
  if (!student) return res.status(404).json({ error: 'Not found' });
  
  const { name, rollNo } = req.body;
  student.name = name;
  student.rollNo = rollNo;
  student.chain.addBlock({
    type: 'student',
    id: req.params.id,
    name,
    rollNo,
    departmentId: student.departmentId,
    classId: student.classId,
    status: 'updated'
  });
  
  res.json({ success: true, student });
});

app.delete('/api/students/:id', (req, res) => {
  const student = students[req.params.id];
  if (!student) return res.status(404).json({ error: 'Not found' });
  
  student.chain.addBlock({
    type: 'student',
    id: req.params.id,
    status: 'deleted'
  });
  
  res.json({ success: true, message: 'Student deleted' });
});

app.get('/api/students/:id/validate', (req, res) => {
  const student = students[req.params.id];
  if (!student) return res.status(404).json({ error: 'Not found' });
  
  res.json({ valid: student.chain.isChainValid() });
});

// ATTENDANCE ROUTES
app.post('/api/attendance', (req, res) => {
  const { studentId, status, date } = req.body;
  const student = students[studentId];
  
  if (!student) return res.status(404).json({ error: 'Student not found' });
  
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
  
  res.json({ success: true, message: 'Attendance marked' });
});

app.get('/api/attendance/student/:studentId', (req, res) => {
  const student = students[req.params.studentId];
  if (!student) return res.status(404).json({ error: 'Student not found' });
  
  const attendanceBlocks = student.chain.getChain().filter(
    block => block.transactions.type === 'attendance'
  );
  
  res.json(attendanceBlocks);
});

app.get('/api/attendance/class/:classId', (req, res) => {
  const classStudents = Object.values(students).filter(s => s.classId === req.params.classId);
  const attendance = [];
  
  classStudents.forEach(student => {
    const blocks = student.chain.getChain().filter(b => b.transactions.type === 'attendance');
    attendance.push(...blocks);
  });
  
  res.json(attendance);
});

app.get('/api/attendance/date/:date', (req, res) => {
  const attendance = [];
  
  Object.values(students).forEach(student => {
    const blocks = student.chain.getChain().filter(
      b => b.transactions.type === 'attendance' && b.transactions.date === req.params.date
    );
    attendance.push(...blocks);
  });
  
  res.json(attendance);
});

// SEARCH
app.get('/api/search/departments/:query', (req, res) => {
  const results = getActive(departments).filter(d => 
    d.name.toLowerCase().includes(req.params.query.toLowerCase())
  );
  res.json(results);
});

app.get('/api/search/classes/:query', (req, res) => {
  const results = getActive(classes).filter(c => 
    c.name.toLowerCase().includes(req.params.query.toLowerCase())
  );
  res.json(results);
});

app.get('/api/search/students/:query', (req, res) => {
  const results = getActive(students).filter(s => 
    s.name.toLowerCase().includes(req.params.query.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(req.params.query.toLowerCase())
  );
  res.json(results);
});

// VALIDATION
app.get('/api/validate/all', (req, res) => {
  const validation = {
    departments: {},
    classes: {},
    students: {}
  };
  
  Object.keys(departments).forEach(id => {
    validation.departments[id] = departments[id].chain.isChainValid();
  });
  
  Object.keys(classes).forEach(id => {
    validation.classes[id] = classes[id].chain.isChainValid();
  });
  
  Object.keys(students).forEach(id => {
    validation.students[id] = students[id].chain.isChainValid();
  });
  
  res.json(validation);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});