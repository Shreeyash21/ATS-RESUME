import express from 'express';
import { protect } from '../middleware/auth.js';
import { analyzeResume, matchJobDescription, getAnalysisHistory } from '../controllers/analyzeController.js';

const router = express.Router();

router.use(protect);

router.post('/ats/:resumeId', analyzeResume);
router.post('/job-match/:resumeId', matchJobDescription);
router.get('/history/:resumeId', getAnalysisHistory);

export default router;
