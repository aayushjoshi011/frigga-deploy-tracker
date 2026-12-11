const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');

// Express 5 forwards errors from async handlers to the error middleware automatically.

exports.list = async (req, res) => {
  // INTERVIEW: likely change -> add pagination (.skip/.limit with ?page=) or filtering by environment/status via req.query.
  const services = await Service.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(services);
};

exports.create = async (req, res) => {
  const { name, environment, repoUrl, healthUrl, status } = req.body;
  const service = await Service.create({
    owner: req.user._id, name, environment, repoUrl, healthUrl, status,
  });
  res.status(201).json(service);
};

exports.getOne = async (req, res) => {
  res.json(req.service);
};

exports.update = async (req, res) => {
  // Only allow these fields to be changed (never owner)
  // INTERVIEW: "Why an allow-list?" -> stops mass assignment, e.g. a client sending owner: otherUserId.
  const allowed = ['name', 'environment', 'repoUrl', 'healthUrl', 'status'];
  allowed.forEach((f) => {
    if (req.body[f] !== undefined) req.service[f] = req.body[f];
  });
  await req.service.save(); // runs schema validation
  res.json(req.service);
};

exports.remove = async (req, res) => {
  // Remove the service and its child records so nothing is left orphaned
  // INTERVIEW: "Could this be a soft delete?" -> add deletedAt/isDeleted and filter it out. Or use a Mongo transaction so all three deletes succeed together.
  await Deployment.deleteMany({ service: req.service._id });
  await Incident.deleteMany({ service: req.service._id });
  await req.service.deleteOne();
  res.json({ message: 'Service deleted' });
};
