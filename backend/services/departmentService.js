const Blockchain = require('../blockchain/Blockchain');

class DepartmentService {
  constructor() {
    this.departments = {};
  }

  createDepartment(id, name) {
    const deptChain = new Blockchain({
      type: 'department',
      id,
      name,
      status: 'active'
    });
    
    this.departments[id] = { id, name, chain: deptChain };
    return this.departments[id];
  }

  getAllDepartments() {
    return Object.values(this.departments).filter(dept => {
      const latestBlock = dept.chain.getLatestBlock();
      return latestBlock.transactions.status !== 'deleted';
    });
  }

  getDepartmentById(id) {
    const dept = this.departments[id];
    if (!dept) return null;
    
    const latestBlock = dept.chain.getLatestBlock();
    if (latestBlock.transactions.status === 'deleted') {
      return null;
    }
    
    return dept;
  }

  updateDepartment(id, name) {
    const dept = this.departments[id];
    if (!dept) return null;
    
    dept.name = name;
    dept.chain.addBlock({
      type: 'department',
      id,
      name,
      status: 'updated'
    });
    
    return dept;
  }

  deleteDepartment(id, hasActiveClasses) {
    const dept = this.departments[id];
    if (!dept) return { success: false, error: 'Department not found' };
    
    if (hasActiveClasses) {
      return { success: false, error: 'Cannot delete department with active classes' };
    }
    
    dept.chain.addBlock({
      type: 'department',
      id,
      status: 'deleted'
    });
    
    return { success: true, message: 'Department deleted' };
  }

  validateDepartmentChain(id) {
    const dept = this.departments[id];
    if (!dept) return null;
    
    return dept.chain.isChainValid();
  }

  searchDepartments(query) {
    return this.getAllDepartments().filter(d =>
      d.name.toLowerCase().includes(query.toLowerCase())
    );
  }
}

module.exports = new DepartmentService();