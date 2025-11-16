const Blockchain = require('../blockchain/Blockchain');

class ClassService {
  constructor() {
    this.classes = {};
  }

  createClass(id, name, departmentId, departmentChain) {
    if (!departmentChain) {
      return { success: false, error: 'Department not found' };
    }
    
    const classChain = new Blockchain(
      {
        type: 'class',
        id,
        name,
        departmentId,
        status: 'active'
      },
      departmentChain.getLatestBlock().hash
    );
    
    this.classes[id] = { id, name, departmentId, chain: classChain };
    return { success: true, class: this.classes[id] };
  }

  getAllClasses() {
    return Object.values(this.classes).filter(cls => {
      const latestBlock = cls.chain.getLatestBlock();
      return latestBlock.transactions.status !== 'deleted';
    });
  }

  getClassesByDepartment(deptId) {
    return this.getAllClasses().filter(c => c.departmentId === deptId);
  }

  getClassById(id) {
    const cls = this.classes[id];
    if (!cls) return null;
    
    const latestBlock = cls.chain.getLatestBlock();
    if (latestBlock.transactions.status === 'deleted') {
      return null;
    }
    
    return cls;
  }

  updateClass(id, name) {
    const cls = this.classes[id];
    if (!cls) return null;
    
    cls.name = name;
    cls.chain.addBlock({
      type: 'class',
      id,
      name,
      departmentId: cls.departmentId,
      status: 'updated'
    });
    
    return cls;
  }

  deleteClass(id, hasActiveStudents) {
    const cls = this.classes[id];
    if (!cls) return { success: false, error: 'Class not found' };
    
    if (hasActiveStudents) {
      return { success: false, error: 'Cannot delete class with active students' };
    }
    
    cls.chain.addBlock({
      type: 'class',
      id,
      status: 'deleted'
    });
    
    return { success: true, message: 'Class deleted' };
  }

  validateClassChain(id) {
    const cls = this.classes[id];
    if (!cls) return null;
    
    return cls.chain.isChainValid();
  }

  searchClasses(query) {
    return this.getAllClasses().filter(c =>
      c.name.toLowerCase().includes(query.toLowerCase())
    );
  }
}

module.exports = new ClassService();