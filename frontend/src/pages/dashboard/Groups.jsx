import React, { useState } from 'react';
import DashboardLayout from '../../components/Layouts/Dashboard';
import AddExpenseModal from '../../components/Groups/AddExpenseModal';
import GroupExpensesModal from '../../components/Groups/GroupExpensesModal';

const Groups = () => {
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isGroupExpensesModalOpen, setIsGroupExpensesModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  // Mock data for groups - now using state setter to allow updates
  const [groups, setGroups] = useState([
    {
      id: 1,
      name: 'Trip to Bali',
      description: 'Vacation expenses with friends',
      totalAmount: 2500,
      members: ['John', 'Alice', 'Bob'],
      expenses: [
        { id: 1, description: 'Hotel', amount: 800, paidBy: 'John' },
        { id: 2, description: 'Flight', amount: 1200, paidBy: 'Alice' },
        { id: 3, description: 'Food', amount: 500, paidBy: 'Bob' }
      ]
    },
    {
      id: 2,
      name: 'Office Lunch',
      description: 'Team lunch expenses',
      totalAmount: 150,
      members: ['Sarah', 'Mike', 'Emma'],
      expenses: [
        { id: 1, description: 'Pizza', amount: 80, paidBy: 'Sarah' },
        { id: 2, description: 'Drinks', amount: 70, paidBy: 'Mike' }
      ]
    }
  ]);

  const handleAddGroup = (groupData) => {
    const newGroup = {
      id: Date.now(), // Simple ID generation
      name: groupData.groupName,
      description: groupData.description,
      totalAmount: parseFloat(groupData.amount) || 0,
      members: groupData.members,
      expenses: []
    };
    
    setGroups(prevGroups => [...prevGroups, newGroup]);
    setIsAddExpenseModalOpen(false);
  };

  const handleViewGroup = (group) => {
    setSelectedGroup(group);
    setIsGroupExpensesModalOpen(true);
  };

  return (
    <DashboardLayout activeMenu="groups">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Group Expenses
          </h1>
          <button
            onClick={() => setIsAddExpenseModalOpen(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Create New Group
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div
              key={group.id}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                {group.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {group.description}
              </p>
              <div className="mb-4">
                <p className="text-2xl font-bold text-green-600">
                  ₹{group.totalAmount.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">Total Amount</p>
              </div>
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Members: {group.members.join(', ')}
                </p>
              </div>
              <button
                onClick={() => handleViewGroup(group)}
                className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white py-2 rounded-md transition-colors"
              >
                View Details
              </button>
            </div>
          ))}
        </div>

        {/* Add Expense Modal */}
        <AddExpenseModal
          isOpen={isAddExpenseModalOpen}
          onClose={() => setIsAddExpenseModalOpen(false)}
          onAddGroup={handleAddGroup}
        />

        {/* Group Expenses Modal */}
        <GroupExpensesModal
          isOpen={isGroupExpensesModalOpen}
          onClose={() => setIsGroupExpensesModalOpen(false)}
          group={selectedGroup}
        />
      </div>
    </DashboardLayout>
  );
};

export default Groups;
