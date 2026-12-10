const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');

// Express 5 forwards errors from async handlers to the error middleware automatically.

exports.list = async (req, res) => {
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
  const allowed = ['name', 'environment', 'repoUrl', 'healthUrl', 'status'];
  allowed.forEach((f) => {
    if (req.body[f] !== undefined) req.service[f] = req.body[f];
  });
  await req.service.save(); // runs schema validation
  res.json(req.service);
};

exports.remove = async (req, res) => {
  // Remove the service and its child records so nothing is left orphaned
  await Deployment.deleteMany({ service: req.service._id });
  await Incident.deleteMany({ service: req.service._id });
  await req.service.deleteOne();
  res.json({ message: 'Service deleted' });
};
