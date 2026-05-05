import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';

// @route   POST /api/tasks
// @desc    Create a new task (admin only)
// @access  Private
export const createTask = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can create tasks',
            });
        }

        const { title, description, projectId, priority, dueDate, assignedTo } = req.body;

        // Validation
        if (!title || !projectId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide title and projectId',
            });
        }

        // Check if project exists
        const project = await Project.findById(projectId);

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
                message: 'Only admin can create tasks',
            });
        }

        let assignedUser = null;

        if (assignedTo) {
            assignedUser = await User.findById(assignedTo).select('role');

            if (!assignedUser) {
                return res.status(404).json({
                    success: false,
                    message: 'Assigned user not found',
                });
            }

            if (assignedUser.role !== 'employee') {
                return res.status(403).json({
                    success: false,
                    message: 'Tasks can only be assigned to employees',
                });
            }

            const isProjectMember = project.members.some(
                (memberId) => memberId.toString() === assignedTo
            );

            if (!isProjectMember) {
                return res.status(400).json({
                    success: false,
                    message: 'Assigned user must be a project member',
                });
            }
        }

        // Create task
        const task = await Task.create({
            title,
            description: description || '',
            projectId,
            priority: priority || 'Medium',
            dueDate: dueDate || null,
            assignedTo: assignedTo || null,
            createdBy: req.user.id,
            status: 'To Do',
        });

        // Populate references
        await task.populate('createdBy', 'name email');
        await task.populate('assignedTo', 'name email');
        await task.populate('projectId', 'name');

        res.status(201).json({
            success: true,
            task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   GET /api/tasks?projectId=xyz
// @desc    Get all tasks in a project
// @access  Private
export const getTasksByProject = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can view project tasks',
            });
        }

        const { projectId } = req.query;

        if (!projectId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide projectId',
            });
        }

        // Check if project exists and user is member
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        const isMember = project.members.some(
            (member) => member.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view tasks in this project',
            });
        }

        const taskQuery = { projectId };

        if (req.user.role !== 'manager') {
            taskQuery.assignedTo = req.user.id;
        }

        // Get tasks visible to this user
        const tasks = await Task.find(taskQuery)
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name')
            .sort('-createdAt');

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   GET /api/tasks/user/assigned
// @desc    Get all tasks assigned to current user
// @access  Private
export const getUserAssignedTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.user.id })
            .populate('createdBy', 'name email')
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name')
            .sort('-createdAt');

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   PUT /api/tasks/:id
// @desc    Update task (status, assignment, priority)
// @access  Private
export const updateTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found',
            });
        }

        // Get project to check permissions
        const project = await Project.findById(task.projectId);

        // Check if user is admin or assigned user
        const isAdmin = project.admin.toString() === req.user.id;
        const isAssigned = task.assignedTo && task.assignedTo.toString() === req.user.id;

        if (!isAdmin && !isAssigned) {
            return res.status(403).json({
                success: false,
                message: 'Only the assigned employee or manager can update this task',
            });
        }

        // Members can only update status
        const { status, priority, assignedTo, dueDate, title, description } = req.body;

        if (!isAdmin && (priority || assignedTo || title || description)) {
            return res.status(403).json({
                success: false,
                message: 'Only admin can update title, description, priority, or assignment',
            });
        }

        // Update allowed fields
        if (status && ['To Do', 'In Progress', 'Done'].includes(status)) {
            task.status = status;
        }

        if (isAdmin) {
            if (title) task.title = title;
            if (description !== undefined) task.description = description;
            if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
                task.priority = priority;
            }
            if (assignedTo !== undefined) {
                if (assignedTo) {
                    const assignedUser = await User.findById(assignedTo).select('role');

                    if (!assignedUser) {
                        return res.status(404).json({
                            success: false,
                            message: 'Assigned user not found',
                        });
                    }

                    if (assignedUser.role !== 'employee') {
                        return res.status(403).json({
                            success: false,
                            message: 'Tasks can only be assigned to employees',
                        });
                    }

                    const isProjectMember = project.members.some(
                        (memberId) => memberId.toString() === assignedTo
                    );

                    if (!isProjectMember) {
                        return res.status(400).json({
                            success: false,
                            message: 'Assigned user must be a project member',
                        });
                    }
                }

                task.assignedTo = assignedTo || null;
            }
            if (dueDate !== undefined) {
                task.dueDate = dueDate || null;
            }
        }

        task = await task.save();

        // Populate references
        await task.populate('createdBy', 'name email');
        await task.populate('assignedTo', 'name email');
        await task.populate('projectId', 'name');

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   DELETE /api/tasks/:id
// @desc    Delete task (admin only)
// @access  Private
export const deleteTask = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can delete tasks',
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found',
            });
        }

        // Get project to check if user is admin
        const project = await Project.findById(task.projectId);

        if (project.admin.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Only admin can delete tasks',
            });
        }

        await Task.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
