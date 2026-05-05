import express from 'express';
import {
    createTask,
    getTasksByProject,
    getUserAssignedTasks,
    updateTask,
    deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Task CRUD
router.post('/', createTask);
router.get('/user/assigned', getUserAssignedTasks);
router.get('/', getTasksByProject);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
