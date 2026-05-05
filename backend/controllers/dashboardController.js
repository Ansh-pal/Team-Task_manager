import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';

// @route   GET /api/dashboard
// @desc    Get dashboard statistics for logged-in user
// @access  Private
export const getDashboard = async (req, res) => {
    try {
        const isManager = req.user.role === 'manager';

        let totalTasks = 0;
        let myTasksCount = 0;
        let tasksByStatus = [];
        let overdueTasks = [];
        let tasksPerMember = [];
        let projectStats = [];
        let unassignedTasks = 0;
        let highPriorityTasks = 0;
        let statusBreakdown = {
            'To Do': 0,
            'In Progress': 0,
            Done: 0,
        };

        if (isManager) {
            // Get all projects user is member of
            const projects = await Project.find({
                members: req.user.id,
            });

            const projectIds = projects.map((p) => p._id);

            // Total tasks count
            totalTasks = await Task.countDocuments({
                projectId: { $in: projectIds },
            });

            myTasksCount = await Task.countDocuments({
                assignedTo: req.user.id,
            });

            // Tasks by status
            tasksByStatus = await Task.aggregate([
                { $match: { projectId: { $in: projectIds } } },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                    },
                },
            ]);

            tasksByStatus.forEach((item) => {
                statusBreakdown[item._id] = item.count;
            });

            // Overdue tasks (dueDate in past and status != Done)
            const now = new Date();
            overdueTasks = await Task.find({
                projectId: { $in: projectIds },
                dueDate: { $lt: now },
                status: { $ne: 'Done' },
            })
                .populate('projectId', 'name')
                .populate('assignedTo', 'name email')
                .select('title priority dueDate projectId assignedTo status');

            // Tasks per project member
            tasksPerMember = await Task.aggregate([
                { $match: { projectId: { $in: projectIds } } },
                {
                    $group: {
                        _id: '$assignedTo',
                        count: { $sum: 1 },
                    },
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'user',
                    },
                },
                { $unwind: '$user' },
                {
                    $project: {
                        _id: 0,
                        userId: '$_id',
                        name: '$user.name',
                        email: '$user.email',
                        taskCount: '$count',
                    },
                },
                { $sort: { taskCount: -1 } },
            ]);

            // Unassigned tasks
            unassignedTasks = await Task.countDocuments({
                projectId: { $in: projectIds },
                assignedTo: null,
            });

            // High priority tasks
            highPriorityTasks = await Task.countDocuments({
                projectId: { $in: projectIds },
                priority: 'High',
                status: { $ne: 'Done' },
            });

            // Projects overview
            const projectsOverview = await Project.find({
                members: req.user.id,
            })
                .select('name admin')
                .populate('admin', 'name email');

            // Count tasks per project
            projectStats = await Promise.all(
                projectsOverview.map(async (project) => {
                    const taskCount = await Task.countDocuments({
                        projectId: project._id,
                    });
                    const completedCount = await Task.countDocuments({
                        projectId: project._id,
                        status: 'Done',
                    });
                    return {
                        projectId: project._id,
                        projectName: project.name,
                        admin: project.admin,
                        totalTasks: taskCount,
                        completedTasks: completedCount,
                        completionPercentage: taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0,
                    };
                })
            );
        } else {
            const assignedTasks = await Task.find({
                assignedTo: req.user.id,
            })
                .populate('projectId', 'name')
                .populate('assignedTo', 'name email')
                .select('title priority dueDate projectId assignedTo status')
                .sort('-createdAt');

            totalTasks = assignedTasks.length;
            myTasksCount = assignedTasks.length;
            const now = new Date();
            overdueTasks = assignedTasks.filter(
                (task) => task.dueDate && new Date(task.dueDate) < now && task.status !== 'Done'
            );

            tasksByStatus = [
                { _id: 'To Do', count: assignedTasks.filter((task) => task.status === 'To Do').length },
                { _id: 'In Progress', count: assignedTasks.filter((task) => task.status === 'In Progress').length },
                { _id: 'Done', count: assignedTasks.filter((task) => task.status === 'Done').length },
            ];

            tasksByStatus.forEach((item) => {
                statusBreakdown[item._id] = item.count;
            });

            tasksPerMember = [
                {
                    userId: req.user.id,
                    name: req.user.name,
                    email: req.user.email,
                    taskCount: assignedTasks.length,
                },
            ];
        }

        res.status(200).json({
            success: true,
            dashboard: {
                summary: {
                    totalTasks,
                    myTasksCount,
                    unassignedTasks,
                    highPriorityTasks,
                    overdueTasks: overdueTasks.length,
                },
                tasksByStatus: statusBreakdown,
                overdueTasks,
                tasksPerMember,
                projectStats,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @route   GET /api/dashboard/project/:projectId
// @desc    Get dashboard stats for specific project
// @access  Private
export const getProjectDashboard = async (req, res) => {
    try {
        if (req.user.role !== 'manager') {
            return res.status(403).json({
                success: false,
                message: 'Only managers can view project dashboard statistics',
            });
        }

        const project = await Project.findById(req.params.projectId).populate(
            'members',
            'name email'
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        // Check if user is member
        const isMember = project.members.some(
            (member) => member._id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view project dashboard',
            });
        }

        // Total tasks in project
        const totalTasks = await Task.countDocuments({
            projectId: req.params.projectId,
        });

        // Tasks by status
        const tasksByStatus = await Task.aggregate([
            { $match: { projectId: req.params.projectId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                },
            },
        ]);

        const statusBreakdown = {
            'To Do': 0,
            'In Progress': 0,
            Done: 0,
        };

        tasksByStatus.forEach((item) => {
            statusBreakdown[item._id] = item.count;
        });

        // Overdue tasks
        const now = new Date();
        const overdueTasks = await Task.countDocuments({
            projectId: req.params.projectId,
            dueDate: { $lt: now },
            status: { $ne: 'Done' },
        });

        // High priority incomplete tasks
        const highPriorityTasks = await Task.countDocuments({
            projectId: req.params.projectId,
            priority: 'High',
            status: { $ne: 'Done' },
        });

        // Tasks per member
        const tasksPerMember = await Task.aggregate([
            { $match: { projectId: req.params.projectId } },
            {
                $group: {
                    _id: '$assignedTo',
                    toDoCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'To Do'] }, 1, 0] },
                    },
                    inProgressCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
                    },
                    doneCount: {
                        $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] },
                    },
                    totalCount: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user',
                },
            },
            { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    userId: '$_id',
                    name: { $ifNull: ['$user.name', 'Unassigned'] },
                    email: '$user.email',
                    toDoCount: 1,
                    inProgressCount: 1,
                    doneCount: 1,
                    totalCount: 1,
                },
            },
            { $sort: { totalCount: -1 } },
        ]);

        // Recent tasks
        const recentTasks = await Task.find({
            projectId: req.params.projectId,
        })
            .populate('assignedTo', 'name email')
            .select('title status priority dueDate assignedTo')
            .sort('-createdAt')
            .limit(5);

        res.status(200).json({
            success: true,
            projectDashboard: {
                projectName: project.name,
                admin: project.admin,
                summary: {
                    totalTasks,
                    completedTasks: statusBreakdown.Done,
                    inProgressTasks: statusBreakdown['In Progress'],
                    todoTasks: statusBreakdown['To Do'],
                    overdueTasks,
                    highPriorityTasks,
                    completionPercentage: totalTasks > 0 ? Math.round((statusBreakdown.Done / totalTasks) * 100) : 0,
                },
                tasksByStatus: statusBreakdown,
                tasksPerMember,
                recentTasks,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
