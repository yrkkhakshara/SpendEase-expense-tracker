import React, { useState } from 'react';
import Modal from '../Modal';

const AddExpenseModal = ({ isOpen, onClose, onAddGroup }) => {
  const [formData, setFormData] = useState({
    groupName: '',
    description: '',
    amount: '',
    members: [],
    paidBy: '',
    splitType: 'equal', // 'equal' or 'manual'
    manualSplits: {} // { memberName: amount }
  });

  const [memberInput, setMemberInput] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addMember = () => {
    if (memberInput.trim() && !formData.members.includes(memberInput.trim())) {
      const newMember = memberInput.trim();
      setFormData(prev => ({
        ...prev,
        members: [...prev.members, newMember],
        manualSplits: {
          ...prev.manualSplits,
          [newMember]: 0
        }
      }));
      setMemberInput('');
    }
  };

  const removeMember = (memberToRemove) => {
    setFormData(prev => {
      const newManualSplits = { ...prev.manualSplits };
      delete newManualSplits[memberToRemove];
      
      return {
        ...prev,
        members: prev.members.filter(member => member !== memberToRemove),
        manualSplits: newManualSplits
      };
    });
  };

  const handleManualSplitChange = (member, amount) => {
    setFormData(prev => ({
      ...prev,
      manualSplits: {
        ...prev.manualSplits,
        [member]: parseFloat(amount) || 0
      }
    }));
  };

  const getTotalManualSplits = () => {
    return Object.values(formData.manualSplits).reduce((sum, amount) => sum + amount, 0);
  };

  const getEqualShare = () => {
    const totalAmount = parseFloat(formData.amount) || 0;
    const memberCount = formData.members.length;
    return memberCount > 0 ? (totalAmount / memberCount).toFixed(2) : 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.groupName.trim() || !formData.amount || formData.members.length === 0) {
      alert('Please fill in all required fields and add at least one member.');
      return;
    }

    // Validate manual splits if selected
    if (formData.splitType === 'manual') {
      const totalManual = getTotalManualSplits();
      const totalAmount = parseFloat(formData.amount);
      
      if (Math.abs(totalManual - totalAmount) > 0.01) {
        alert(`Manual splits total (₹${totalManual.toFixed(2)}) must equal the total amount (₹${totalAmount.toFixed(2)})`);
        return;
      }
    }
    
    // Call the parent component's function to add the group
    if (onAddGroup) {
      onAddGroup(formData);
    }
    
    // Reset form
    setFormData({
      groupName: '',
      description: '',
      amount: '',
      members: [],
      paidBy: '',
      splitType: 'equal',
      manualSplits: {}
    });
    setMemberInput('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Group">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Group Name
          </label>
          <input
            type="text"
            name="groupName"
            value={formData.groupName}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="3"
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Total Amount (₹)
          </label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleInputChange}
            step="0.01"
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Add Members
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={memberInput}
              onChange={(e) => setMemberInput(e.target.value)}
              placeholder="Enter member name"
              className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <button
              type="button"
              onClick={addMember}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.members.map((member, index) => (
              <span
                key={index}
                className="bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {member}
                <button
                  type="button"
                  onClick={() => removeMember(member)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Split Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            How to split the expense?
          </label>
          <div className="flex gap-4 mb-3">
            <label className="flex items-center">
              <input
                type="radio"
                name="splitType"
                value="equal"
                checked={formData.splitType === 'equal'}
                onChange={handleInputChange}
                className="mr-2"
              />
              <span className="text-gray-700 dark:text-gray-300">Split equally</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="splitType"
                value="manual"
                checked={formData.splitType === 'manual'}
                onChange={handleInputChange}
                className="mr-2"
              />
              <span className="text-gray-700 dark:text-gray-300">Enter amounts manually</span>
            </label>
          </div>

          {/* Equal Split Preview */}
          {formData.splitType === 'equal' && formData.members.length > 0 && formData.amount && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Each person pays: ₹{getEqualShare()}
              </p>
            </div>
          )}

          {/* Manual Split Entry */}
          {formData.splitType === 'manual' && formData.members.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Enter the amount each person should pay:
              </p>
              {formData.members.map((member) => (
                <div key={member} className="flex items-center gap-3">
                  <span className="w-20 text-sm text-gray-700 dark:text-gray-300">{member}:</span>
                  <div className="flex-1 flex items-center gap-2">
                    <span className="text-sm">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.manualSplits[member] || ''}
                      onChange={(e) => handleManualSplitChange(member, e.target.value)}
                      className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              ))}
              <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                <div className="flex justify-between text-sm">
                  <span>Total manual splits:</span>
                  <span className={`font-medium ${
                    Math.abs(getTotalManualSplits() - (parseFloat(formData.amount) || 0)) < 0.01 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    ₹{getTotalManualSplits().toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Total amount:</span>
                  <span className="font-medium">₹{(parseFloat(formData.amount) || 0).toFixed(2)}</span>
                </div>
                {Math.abs(getTotalManualSplits() - (parseFloat(formData.amount) || 0)) > 0.01 && (
                  <p className="text-xs text-red-600 mt-1">
                    Manual splits must equal the total amount
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Paid By
          </label>
          <select
            name="paidBy"
            value={formData.paidBy}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          >
            <option value="">Select who paid</option>
            {formData.members.map((member, index) => (
              <option key={index} value={member}>
                {member}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md"
          >
            Create Group
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddExpenseModal;