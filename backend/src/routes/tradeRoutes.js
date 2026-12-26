const express = require('express');
const tradeController = require('../controllers/tradeController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const {
  createTradeValidator,
  updateTradeValidator,
  tradeIdValidator,
} = require('../validators/tradeValidators');

const router = express.Router();

router.use(protect);

// Static sub-routes must be defined before parameterized /:id
router.get('/export', tradeController.exportTradesCsv);
router.get('/meta', tradeController.getTradeMeta);

router.get('/', tradeController.listTrades);
router.post('/', createTradeValidator, validateRequest, tradeController.createTrade);
router.get('/:id', tradeIdValidator, validateRequest, tradeController.getTrade);
router.put('/:id', updateTradeValidator, validateRequest, tradeController.updateTrade);
router.delete('/:id', tradeIdValidator, validateRequest, tradeController.deleteTrade);

module.exports = router;
