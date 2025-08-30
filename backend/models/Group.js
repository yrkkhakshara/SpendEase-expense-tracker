// Mock Group model for in-memory storage
// This would typically be a database model

class Group {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.members = data.members || [];
    this.createdBy = data.createdBy;
    this.totalAmount = data.totalAmount || 0;
    this.splitType = data.splitType || 'equal';
    this.manualSplits = data.manualSplits || {};
    this.expenses = data.expenses || [];
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = Group;
