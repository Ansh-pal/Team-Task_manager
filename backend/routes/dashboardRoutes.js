import express from 'express';
import { getDashboard, getProjectDashboard } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Dashboard routes
router.get('/', getDashboard);
router.get('/project/:projectId', getProjectDashboard);

export default router;
