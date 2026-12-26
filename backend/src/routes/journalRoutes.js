const express = require('express');
const journalController = require('../controllers/journalController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const {
  createJournalValidator,
  updateJournalValidator,
  journalIdValidator,
} = require('../validators/journalValidators');

const router = express.Router();

router.use(protect);

router.get('/', journalController.listEntries);
router.post('/', createJournalValidator, validateRequest, journalController.createEntry);
router.get('/:id', journalIdValidator, validateRequest, journalController.getEntry);
router.put('/:id', updateJournalValidator, validateRequest, journalController.updateEntry);
router.delete('/:id', journalIdValidator, validateRequest, journalController.deleteEntry);

module.exports = router;
