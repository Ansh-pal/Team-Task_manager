import express from 'express';
import {
    createProject,
    getProjects,
    getProjectById,
    addMember,
    removeMember,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Project CRUD
router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);

// Member management
router.post('/:id/members', addMember);
router.delete('/:id/members/:memberId', removeMember);

export default router;
