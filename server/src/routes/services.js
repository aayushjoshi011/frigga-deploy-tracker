const router = require('express').Router();
const auth = require('../middleware/auth');
const loadService = require('../middleware/loadService');
const services = require('../controllers/serviceController');
const deployments = require('../controllers/deploymentController');
const incidents = require('../controllers/incidentController');

router.use(auth); // every route below requires login

router.route('/').get(services.list).post(services.create);

router.route('/:serviceId')
  .get(loadService, services.getOne)
  .put(loadService, services.update)
  .delete(loadService, services.remove);

router.route('/:serviceId/deployments')
  .get(loadService, deployments.list)
  .post(loadService, deployments.create);

router.route('/:serviceId/incidents')
  .get(loadService, incidents.list)
  .post(loadService, incidents.create);

module.exports = router;
