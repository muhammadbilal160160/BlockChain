const Block = require('./Block');

class Blockchain {
  constructor(genesisData, previousHash = '0') {
    this.chain = [];
    this.createGenesisBlock(genesisData, previousHash);
  }

  createGenesisBlock(data, previousHash) {
    const genesisBlock = new Block(0, Date.now(), data, previousHash);
    genesisBlock.mineBlock(4);
    this.chain.push(genesisBlock);
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(transactions) {
    const newBlock = new Block(
      this.chain.length,
      Date.now(),
      transactions,
      this.getLatestBlock().hash
    );
    newBlock.mineBlock(4);
    this.chain.push(newBlock);
    return newBlock;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Recalculate hash
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      // Check previous hash link
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }

      // Check PoW
      if (!currentBlock.hash.startsWith('0000')) {
        return false;
      }
    }
    return true;
  }

  getChain() {
    return this.chain;
  }
}

module.exports = Blockchain;