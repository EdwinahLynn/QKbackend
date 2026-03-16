const mongoose = require('mongoose');

const employeeSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name']
        },
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true
        },
        phone: {
            type: String,
            required: [true, 'Please add a phone number']
        },
        department: {
            type: String,
            required: [true, 'Please add a department']
        },
        designation: {
            type: String,
            required: [true, 'Please add a designation']
        },
        salary: {
            type: Number,
            required: [true, 'Please add a salary']
        },
        status: {
            type: String,
            enum: ['Active', 'Inactive'],
            default: 'Active'
        },
        joiningDate: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Employee', employeeSchema);
