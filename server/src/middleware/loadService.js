const Service = require('../models/Service');

// For routes with :serviceId. Loads the service ONLY if it belongs to the logged-in user,
// so one user can never read or change another user's data.
module.exports = async function loadService(req, res, next) {
  // INTERVIEW: "What stops user A reading user B's service?" -> the owner filter below. This is authorization (vs authentication).
  const service = await Service.findOne({ _id: req.params.serviceId, owner: req.user._id });
  if (!service) return res.status(404).json({ message: 'Service not found' });
  req.service = service;
  next();
};
