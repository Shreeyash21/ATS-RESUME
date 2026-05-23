import express from 'express';
import { protect } from '../middleware/auth.js';
import { getDashboardStats, getScoreHistory, getSkillsAnalysis } from '../controllers/dashboardController.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/score-history', getScoreHistory);
router.get('/skills-analysis', getSkillsAnalysis);

export default router;
