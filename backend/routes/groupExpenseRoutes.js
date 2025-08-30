const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// Mock group expenses data
let groupExpenses = [
    {
        id: '1',
        groupId: '1',
        description: 'Hotel booking',
        amount: 8000,
        category: 'accommodation',
        paidBy: 'john@example.com',
        splitType: 'equal',
        splits: [
            { email: 'john@example.com', amount: 2666.67 },
            { email: 'jane@example.com', amount: 2666.67 },
            { email: 'mike@example.com', amount: 2666.67 }
        ],
        createdAt: new Date('2024-01-16')
    },
    {
        id: '2',
        groupId: '1', 
        description: 'Dinner at beach resort',
        amount: 4500,
        category: 'food',
        paidBy: 'jane@example.com',
        splitType: 'manual',
        splits: [
            { email: 'john@example.com', amount: 1500 },
            { email: 'jane@example.com', amount: 1500 },
            { email: 'mike@example.com', amount: 1500 }
        ],
        createdAt: new Date('2024-01-17')
    }
];

// Get all expenses for a group
router.get('/group/:groupId', protect, (req, res) => {
    try {
        const groupId = req.params.groupId;
        
        const expenses = groupExpenses.filter(expense => expense.groupId === groupId);
        
        res.json({
            success: true,
            data: expenses
        });
    } catch (error) {
        console.error('Error fetching group expenses:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch group expenses'
        });
    }
});

// Add a new group expense
router.post('/', protect, (req, res) => {
    try {
        const { groupId, description, amount, category, splitType, splits } = req.body;
        const userEmail = req.user.email;
        
        if (!groupId || !description || !amount || !category || !splitType || !splits) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }
        
        // Validate splits
        const totalSplitAmount = splits.reduce((sum, split) => sum + split.amount, 0);
        if (Math.abs(totalSplitAmount - amount) > 0.01) {
            return res.status(400).json({
                success: false,
                message: 'Split amounts do not match total expense amount'
            });
        }
        
        const newExpense = {
            id: (groupExpenses.length + 1).toString(),
            groupId,
            description,
            amount: parseFloat(amount),
            category,
            paidBy: userEmail,
            splitType,
            splits: splits.map(split => ({
                email: split.email,
                amount: parseFloat(split.amount)
            })),
            createdAt: new Date()
        };
        
        groupExpenses.push(newExpense);
        
        res.status(201).json({
            success: true,
            message: 'Group expense added successfully',
            data: newExpense
        });
    } catch (error) {
        console.error('Error adding group expense:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add group expense'
        });
    }
});

// Get a specific group expense
router.get('/:id', protect, (req, res) => {
    try {
        const expenseId = req.params.id;
        
        const expense = groupExpenses.find(exp => exp.id === expenseId);
        
        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Group expense not found'
            });
        }
        
        res.json({
            success: true,
            data: expense
        });
    } catch (error) {
        console.error('Error fetching group expense:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch group expense'
        });
    }
});

// Update a group expense
router.put('/:id', protect, (req, res) => {
    try {
        const expenseId = req.params.id;
        const userEmail = req.user.email;
        const { description, amount, category, splitType, splits } = req.body;
        
        const expenseIndex = groupExpenses.findIndex(exp => exp.id === expenseId);
        
        if (expenseIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Group expense not found'
            });
        }
        
        // Only the person who paid can update
        if (groupExpenses[expenseIndex].paidBy !== userEmail) {
            return res.status(403).json({
                success: false,
                message: 'Only the person who paid can update this expense'
            });
        }
        
        // Validate splits if provided
        if (splits && amount) {
            const totalSplitAmount = splits.reduce((sum, split) => sum + split.amount, 0);
            if (Math.abs(totalSplitAmount - amount) > 0.01) {
                return res.status(400).json({
                    success: false,
                    message: 'Split amounts do not match total expense amount'
                });
            }
        }
        
        // Update expense
        if (description) groupExpenses[expenseIndex].description = description;
        if (amount) groupExpenses[expenseIndex].amount = parseFloat(amount);
        if (category) groupExpenses[expenseIndex].category = category;
        if (splitType) groupExpenses[expenseIndex].splitType = splitType;
        if (splits) {
            groupExpenses[expenseIndex].splits = splits.map(split => ({
                email: split.email,
                amount: parseFloat(split.amount)
            }));
        }
        
        res.json({
            success: true,
            message: 'Group expense updated successfully',
            data: groupExpenses[expenseIndex]
        });
    } catch (error) {
        console.error('Error updating group expense:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update group expense'
        });
    }
});

// Delete a group expense
router.delete('/:id', protect, (req, res) => {
    try {
        const expenseId = req.params.id;
        const userEmail = req.user.email;
        
        const expenseIndex = groupExpenses.findIndex(exp => exp.id === expenseId);
        
        if (expenseIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Group expense not found'
            });
        }
        
        // Only the person who paid can delete
        if (groupExpenses[expenseIndex].paidBy !== userEmail) {
            return res.status(403).json({
                success: false,
                message: 'Only the person who paid can delete this expense'
            });
        }
        
        groupExpenses.splice(expenseIndex, 1);
        
        res.json({
            success: true,
            message: 'Group expense deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting group expense:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete group expense'
        });
    }
});

// Get balance summary for a group
router.get('/group/:groupId/balance', protect, (req, res) => {
    try {
        const groupId = req.params.groupId;
        
        const expenses = groupExpenses.filter(expense => expense.groupId === groupId);
        
        // Calculate balance for each member
        const balances = {};
        
        expenses.forEach(expense => {
            // Add amount paid by user
            if (!balances[expense.paidBy]) {
                balances[expense.paidBy] = 0;
            }
            balances[expense.paidBy] += expense.amount;
            
            // Subtract amounts owed by each member
            expense.splits.forEach(split => {
                if (!balances[split.email]) {
                    balances[split.email] = 0;
                }
                balances[split.email] -= split.amount;
            });
        });
        
        res.json({
            success: true,
            data: balances
        });
    } catch (error) {
        console.error('Error calculating group balance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to calculate group balance'
        });
    }
});

module.exports = router;
