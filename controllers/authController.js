const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { username, password } = req.body;

    // Backend static credentials check
    const staticUsername = 'admin';
    // Hashed version of Admin@123
    const staticPasswordHash = await bcrypt.hash('Admin@123', 10);

    // Validate request
    if (!username || !password) {
        return res.status(400).json({ message: 'Please provide both username and password' });
    }

    // Check credentials
    if (username === staticUsername && (await bcrypt.compare(password, staticPasswordHash))) {
        res.json({
            token: generateToken({ username: staticUsername }),
            user: {
                username: staticUsername
            }
        });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
};

// Generate JWT
const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: '1h',
    });
};

module.exports = {
    loginUser,
};
