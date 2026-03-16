const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Employee = require('../models/Employee');

// @desc    Get dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private
router.get('/summary', protect, async (req, res) => {
    try {
        const totalEmployees = await Employee.countDocuments();
        const activeEmployees = await Employee.countDocuments({ status: 'Active' });
        const inactiveEmployees = await Employee.countDocuments({ status: 'Inactive' });

        // Count distinct departments
        const departments = await Employee.distinct('department');

        res.json({
            totalEmployees,
            activeEmployees,
            inactiveEmployees,
            departments: departments.length
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
