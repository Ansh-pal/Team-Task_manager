import Project from '../models/Project.js';
import User from '../models/User.js';

// @route   POST /api/projects
// @desc    Create a new project (creator becomes admin)
// @access  Private
export const createProject = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can create projects',
            });
        }

        const { name, description } = req.body;

        // Validation
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a project name',
            });
        }

        // Create project with current user as admin
        const project = await Project.create({
            name,
            description: description || '',
            admin: req.user.id,
            members: [req.user.id], // Admin is also a member
        });

        // Populate admin and members data
        await project.populate('admin', 'name email role');
        await project.populate('members', 'name email role');

        res.status(201).json({
            success: true,
            project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   GET /api/projects
// @desc    Get all projects for logged-in user
// @access  Private
export const getProjects = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can view projects',
            });
        }

        // Get projects where user is admin or member
        const projects = await Project.find({
            members: req.user.id,
        })
            .populate('admin', 'name email role')
            .populate('members', 'name email role')
            .sort('-createdAt');

        res.status(200).json({
            success: true,
            count: projects.length,
            projects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   GET /api/projects/:id
// @desc    Get project details by ID
// @access  Private
export const getProjectById = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can view project details',
            });
        }

        const project = await Project.findById(req.params.id)
            .populate('admin', 'name email role')
            .populate('members', 'name email role');

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        // Check if user is member of this project
        const isMember = project.members.some(
            (member) => member._id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this project',
            });
        }

        res.status(200).json({
            success: true,
            project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   POST /api/projects/:id/members
// @desc    Add member to project (admin only)
// @access  Private
export const addMember = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can add members',
            });
        }

        const { email } = req.body;

        // Validation
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an email',
            });
        }

        // Get project
        const project = await Project.findById(req.params.id).populate(
            'members',
            'email role'
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        // Check if user is admin
        if (project.admin.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Only admin can add members',
            });
        }

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        // Check if user is already a member
        const isMember = project.members.some(
            (member) => member._id.toString() === user._id.toString()
        );

        if (isMember) {
            return res.status(400).json({
                success: false,
                message: 'User is already a member',
            });
        }

        // Add member
        project.members.push(user._id);
        await project.save();

        // Populate and return updated project
        await project.populate('admin', 'name email role');
        await project.populate('members', 'name email role');

        res.status(200).json({
            success: true,
            message: 'Member added successfully',
            project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   DELETE /api/projects/:id/members/:memberId
// @desc    Remove member from project (admin only)
// @access  Private
export const removeMember = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can remove members',
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        // Check if user is admin
        if (project.admin.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Only admin can remove members',
            });
        }

        // Cannot remove admin from project
        if (project.admin.toString() === req.params.memberId) {
            return res.status(400).json({
                success: false,
                message: 'Cannot remove admin from project',
            });
        }

        // Remove member
        project.members = project.members.filter(
            (memberId) => memberId.toString() !== req.params.memberId
        );

        await project.save();

        // Populate and return updated project
        await project.populate('admin', 'name email role');
        await project.populate('members', 'name email role');

        res.status(200).json({
            success: true,
            message: 'Member removed successfully',
            project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
