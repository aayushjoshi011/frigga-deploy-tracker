const Deployment = require('../models/Deployment');

exports.list = async (req, res) => {
  const deployments = await Deployment.find({ service: req.service._id }).sort({ deployedAt: -1 });
  res.json(deployments);
};

exports.create = async (req, res) => {
  const { version, status, notes, deployedAt } = req.body;
  const deployment = await Deployment.create({
    service: req.service._id, version, status, notes, deployedAt,
  });
  res.status(201).json(deployment);
};
