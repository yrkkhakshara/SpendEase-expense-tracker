// Mock GroupExpense model for in-memory storage
// This would typically be a database model

class GroupExpense {
  constructor(data) {
    this.id = data.id;
    this.groupId = data.groupId;
    this.description = data.description;
    this.amount = data.amount;
    this.paidBy = data.paidBy;
    this.category = data.category;
    this.splitType = data.splitType;
    this.splits = data.splits;
    this.receipt = data.receipt;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = GroupExpense;
