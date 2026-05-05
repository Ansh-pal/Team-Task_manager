import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
};

// @route   POST /api/auth/signup
// @desc    Register a user
// @access  Public
export const signup = async (req, res) => {
    try {
        const { name, email, password, passwordConfirm, role } = req.body;

        // Validation
        if (!name || !email || !password || !passwordConfirm || !role) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields',
            });
        }

        if (!['manager', 'employee'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid role',
            });
        }

        if (password !== passwordConfirm) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match',
            });
        }

        // Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({
                success: false,
                message: 'Email already in use',
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            role,
        });

        // Remove password from response
        user.password = undefined;

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            token,
            user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Validation
        if (!email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email, password, and role',
            });
        }

        if (!['manager', 'employee'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid role',
            });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        // Check if password matches
        const isPasswordMatched = await user.matchPassword(password);

        if (!isPasswordMatched) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        const userRole = user.role || 'manager';

        if (userRole !== role) {
            return res.status(401).json({
                success: false,
                message: 'Role does not match this account',
            });
        }

        // Remove password from response
        user.role = userRole;
        user.password = undefined;

        // Generate token
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            token,
            user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   GET /api/auth/me
// @desc    Get current user (protected route)
// @access  Private
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (user && !user.role) {
            user.role = 'manager';
        }

        res.status(200).json({
            success: true,
            user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
