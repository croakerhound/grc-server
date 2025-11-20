
var InternalauditController = require('../controllers/internalaudit')
var controller = {
  gdprtrackerlisting: function (req, res) {
    InternalauditController.gdprtrackerlisting(req, res)
  }
}
module.exports = controller
