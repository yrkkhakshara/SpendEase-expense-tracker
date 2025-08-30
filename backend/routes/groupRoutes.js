const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// Mock groups data
let groups = [
    {
        id: '1',
        name: 'Trip to Goa',
        description: 'Vacation expenses with friends',
        members: ['john@example.com', 'jane@example.com', 'mike@example.com'],
        createdBy: 'john@example.com',
        createdAt: new Date('2024-01-15'),
        totalExpenses: 15000,
        expenses: []
    },
    {
        id: '2', 
        name: 'Office Lunch',
        description: 'Team lunch expenses',
        members: ['alice@company.com', 'bob@company.com'],
        createdBy: 'alice@company.com',
        createdAt: new Date('2024-02-01'),
        totalExpenses: 2500,
        expenses: []
    }
];

// Get all groups for a user
router.get('/', protect, (req, res) => {
    try {
        const userEmail = req.user.email;
        
        // Filter groups where user is a member
        const userGroups = groups.filter(group => 
            group.members.includes(userEmail) || group.createdBy === userEmail
        );
        
        res.json({
            success: true,
            data: userGroups
        });
    } catch (error) {
        console.error('Error fetching groups:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch groups'
        });
    }
});

// Create a new group
router.post('/', protect, (req, res) => {
    try {
        const { name, description, members } = req.body;
        const userEmail = req.user.email;
        
        if (!name || !members || members.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Group name and members are required'
            });
        }
        
        const newGroup = {
            id: (groups.length + 1).toString(),
            name,
            description: description || '',
            members: [...new Set([userEmail, ...members])], // Add creator and ensure unique members
            createdBy: userEmail,
            createdAt: new Date(),
            totalExpenses: 0,
            expenses: []
        };
        
        groups.push(newGroup);
        
        res.status(201).json({
            success: true,
            message: 'Group created successfully',
            data: newGroup
        });
    } catch (error) {
        console.error('Error creating group:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create group'
        });
    }
});

// Get a specific group
router.get('/:id', protect, (req, res) => {
    try {
        const groupId = req.params.id;
        const userEmail = req.user.email;
        
        const group = groups.find(g => g.id === groupId);
        
        if (!group) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }
        
        // Check if user is a member
        if (!group.members.includes(userEmail) && group.createdBy !== userEmail) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }
        
        res.json({
            success: true,
            data: group
        });
    } catch (error) {
        console.error('Error fetching group:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch group'
        });
    }
});

// Update a group
router.put('/:id', protect, (req, res) => {
    try {
        const groupId = req.params.id;
        const userEmail = req.user.email;
        const { name, description, members } = req.body;
        
        const groupIndex = groups.findIndex(g => g.id === groupId);
        
        if (groupIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }
        
        // Only group creator can update
        if (groups[groupIndex].createdBy !== userEmail) {
            return res.status(403).json({
                success: false,
                message: 'Only group creator can update the group'
            });
        }
        
        // Update group
        if (name) groups[groupIndex].name = name;
        if (description !== undefined) groups[groupIndex].description = description;
        if (members) groups[groupIndex].members = [...new Set([userEmail, ...members])];
        
        res.json({
            success: true,
            message: 'Group updated successfully',
            data: groups[groupIndex]
        });
    } catch (error) {
        console.error('Error updating group:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update group'
        });
    }
});

// Delete a group
router.delete('/:id', protect, (req, res) => {
    try {
        const groupId = req.params.id;
        const userEmail = req.user.email;
        
        const groupIndex = groups.findIndex(g => g.id === groupId);
        
        if (groupIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Group not found'
            });
        }
        
        // Only group creator can delete
        if (groups[groupIndex].createdBy !== userEmail) {
            return res.status(403).json({
                success: false,
                message: 'Only group creator can delete the group'
            });
        }
        
        groups.splice(groupIndex, 1);
        
        res.json({
            success: true,
            message: 'Group deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting group:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete group'
        });
    }
});

module.exports = router;
