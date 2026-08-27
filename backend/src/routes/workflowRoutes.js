const express = require('express');
const { body } = require('express-validator');
const workflowController = require('../controllers/workflowController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

// All workflow routes require authentication
router.use(protect);

router.get('/dashboard', workflowController.getDashboard);

router.get('/', workflowController.list);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Workflow name is required'),
  ],
  validate,
  workflowController.create
);

router.post(
  '/generate',
  [
    body('prompt').trim().notEmpty().withMessage('Prompt string is required'),
  ],
  validate,
  workflowController.generate
);

router.get('/:id', workflowController.getOne);

router.put('/:id', workflowController.update);

router.post('/:id/duplicate', workflowController.duplicate);

router.post('/:id/execute', workflowController.execute);

router.delete('/:id', workflowController.delete);

module.exports = router;
