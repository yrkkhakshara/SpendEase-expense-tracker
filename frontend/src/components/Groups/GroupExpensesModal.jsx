import React from 'react';
import Modal from '../Modal';

const GroupExpensesModal = ({ isOpen, onClose, group }) => {
  if (!group) return null;

  const calculateBalance = () => {
    const totalAmount = group.totalAmount;
    const perPersonAmount = totalAmount / group.members.length;
    
    return group.members.map(member => {
      const paid = group.expenses
        .filter(expense => expense.paidBy === member)
        .reduce((sum, expense) => sum + expense.amount, 0);
      
      const owes = perPersonAmount - paid;
      
      return {
        name: member,
        paid: paid,
        owes: owes,
        balance: -owes // Negative means they owe money, positive means they are owed money
      };
    });
  };

  const balances = calculateBalance();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={group.name}>
      <div className="space-y-6">
        {/* Group Info */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Group Information</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-2">{group.description}</p>
          <p className="text-2xl font-bold text-green-600">
            Total: ₹{group.totalAmount.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500">
            Per person: ₹{(group.totalAmount / group.members.length).toFixed(2)}
          </p>
        </div>

        {/* Expenses List */}
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Expenses</h3>
          <div className="space-y-2">
            {group.expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {expense.description}
                  </p>
                  <p className="text-sm text-gray-500">
                    Paid by {expense.paidBy}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800 dark:text-white">
                    ₹{expense.amount.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Balance Summary */}
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Balance Summary</h3>
          <div className="space-y-2">
            {balances.map((balance, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {balance.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    Paid: ₹{balance.paid.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  {balance.balance > 0 ? (
                    <p className="font-semibold text-green-600">
                      Owed: ₹{balance.balance.toFixed(2)}
                    </p>
                  ) : balance.balance < 0 ? (
                    <p className="font-semibold text-red-600">
                      Owes: ₹{Math.abs(balance.balance).toFixed(2)}
                    </p>
                  ) : (
                    <p className="font-semibold text-gray-600 dark:text-gray-400">
                      Even
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Settlement Suggestions */}
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Settlement Suggestions</h3>
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Settlement calculations would appear here based on who owes whom to minimize transactions.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            onClick={onClose}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default GroupExpensesModal;