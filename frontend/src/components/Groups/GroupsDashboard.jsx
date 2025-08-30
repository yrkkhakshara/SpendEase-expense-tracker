import React, { useState, useEffect } from 'react';
import { LuPlus, LuUsers, LuDollarSign, LuCalendar, LuTrash2, LuEdit3 } from 'react-icons/lu';
import axiosInstance from '../../utils/axiosInstance';
import CreateGroupModal from './CreateGroupModal';
import GroupExpensesModal from './GroupExpensesModal';
import AddExpenseModal from './AddExpenseModal';

const GroupsDashboard = () => {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showExpensesModal, setShowExpensesModal] = useState(false);
    const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState(null);

    useEffect(() => {
        fetchGroups();
    }, []);

    const fetchGroups = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/api/v1/groups/my-groups');
            if (response.data.success) {
                setGroups(response.data.groups);
            }
        } catch (error) {
            console.error('Error fetching groups:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGroupCreated = (newGroup) => {
        setGroups([newGroup, ...groups]);
        setShowCreateModal(false);
    };

    const handleExpenseAdded = () => {
        fetchGroups(); // Refresh groups to get updated totals
        setShowAddExpenseModal(false);
    };

    const handleViewExpenses = (group) => {
        setSelectedGroup(group);
        setShowExpensesModal(true);
    };

    const handleAddExpense = (group) => {
        setSelectedGroup(group);
        setShowAddExpenseModal(true);
    };

    const handleDeleteGroup = async (groupId) => {
        if (window.confirm('Are you sure you want to delete this group?')) {
            try {
                await axiosInstance.delete(`/api/v1/groups/${groupId}`);
                setGroups(groups.filter(group => group._id !== groupId));
            } catch (error) {
                console.error('Error deleting group:', error);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-lg text-gray-600">Loading groups...</div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                        Group Expenses
                    </h1>
                    <p className="text-gray-600 mt-2">Manage and track shared expenses with your groups</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105"
                    style={{ 
                        backgroundColor: 'var(--color-primary)',
                        color: 'white'
                    }}
                >
                    <LuPlus className="text-lg" />
                    Create Group
                </button>
            </div>

            {/* Groups Grid */}
            {groups.length === 0 ? (
                <div className="text-center py-12">
                    <LuUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-600 mb-2">No groups yet</h3>
                    <p className="text-gray-500 mb-6">Create your first group to start tracking shared expenses</p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-6 py-3 rounded-lg font-medium transition-all duration-200"
                        style={{ 
                            backgroundColor: 'var(--color-primary)',
                            color: 'white'
                        }}
                    >
                        Create Group
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groups.map((group) => (
                        <div
                            key={group._id}
                            className="rounded-xl p-6 shadow-sm border transition-all duration-200 hover:shadow-md"
                            style={{ 
                                backgroundColor: 'var(--bg-secondary)',
                                borderColor: 'var(--border-primary)'
                            }}
                        >
                            {/* Group Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                                        {group.name}
                                    </h3>
                                    {group.description && (
                                        <p className="text-sm text-gray-600">{group.description}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleDeleteGroup(group._id)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Group"
                                    >
                                        <LuTrash2 className="text-sm" />
                                    </button>
                                </div>
                            </div>

                            {/* Group Stats */}
                            <div className="space-y-3 mb-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <LuUsers className="text-sm" />
                                        <span className="text-sm">Members</span>
                                    </div>
                                    <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                                        {group.members.length}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <LuDollarSign className="text-sm" />
                                        <span className="text-sm">Total</span>
                                    </div>
                                    <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
                                        ₹{group.totalAmount.toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <LuCalendar className="text-sm" />
                                        <span className="text-sm">Expenses</span>
                                    </div>
                                    <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                                        {group.expenses.length}
                                    </span>
                                </div>
                            </div>

                            {/* Members List */}
                            <div className="mb-4">
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Members:</h4>
                                <div className="flex flex-wrap gap-1">
                                    {group.members.slice(0, 3).map((member, index) => (
                                        <span
                                            key={member.memberId}
                                            className="px-2 py-1 text-xs rounded-full"
                                            style={{ 
                                                backgroundColor: 'var(--bg-primary)',
                                                color: 'var(--text-secondary)'
                                            }}
                                        >
                                            {member.name}
                                        </span>
                                    ))}
                                    {group.members.length > 3 && (
                                        <span
                                            className="px-2 py-1 text-xs rounded-full"
                                            style={{ 
                                                backgroundColor: 'var(--bg-primary)',
                                                color: 'var(--text-secondary)'
                                            }}
                                        >
                                            +{group.members.length - 3} more
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleViewExpenses(group)}
                                    className="flex-1 py-2 px-3 text-sm rounded-lg border transition-colors"
                                    style={{ 
                                        borderColor: 'var(--border-primary)',
                                        color: 'var(--text-primary)'
                                    }}
                                >
                                    View Expenses
                                </button>
                                <button
                                    onClick={() => handleAddExpense(group)}
                                    className="flex-1 py-2 px-3 text-sm rounded-lg font-medium transition-colors text-white"
                                    style={{ 
                                        backgroundColor: 'var(--color-primary)'
                                    }}
                                >
                                    Add Expense
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            {showCreateModal && (
                <CreateGroupModal
                    onClose={() => setShowCreateModal(false)}
                    onGroupCreated={handleGroupCreated}
                />
            )}

            {showExpensesModal && selectedGroup && (
                <GroupExpensesModal
                    group={selectedGroup}
                    onClose={() => setShowExpensesModal(false)}
                />
            )}

            {showAddExpenseModal && selectedGroup && (
                <AddExpenseModal
                    group={selectedGroup}
                    onClose={() => setShowAddExpenseModal(false)}
                    onExpenseAdded={handleExpenseAdded}
                />
            )}
        </div>
    );
};

export default GroupsDashboard;
