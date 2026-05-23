import express from 'express';
import { protect } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import {
  improveSection, generateSummary, generateCoverLetter,
  chatAssistant, getInterviewQuestions, improveAllBullets
} from '../controllers/aiController.js';

const router = express.Router();

router.use(protect);
router.use(aiRateLimiter);

router.post('/improve-section', improveSection);
router.post('/generate-summary', generateSummary);
router.post('/cover-letter', generateCoverLetter);
router.post('/chat', chatAssistant);
router.post('/interview-questions', getInterviewQuestions);
router.post('/improve-bullets/:resumeId', improveAllBullets);

export default router;
