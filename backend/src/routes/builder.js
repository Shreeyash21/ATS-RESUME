import express from 'express';
import { protect } from '../middleware/auth.js';
import { createBuiltResume, updateBuiltResume, getTemplates } from '../controllers/builderController.js';

const router = express.Router();

router.use(protect);

router.post('/create', createBuiltResume);
router.put('/:id', updateBuiltResume);
router.get('/templates', getTemplates);

export default router;
