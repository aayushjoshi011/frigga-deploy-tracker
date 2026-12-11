const Incident = require('../models/Incident');

exports.list = async (req, res) => {
  const incidents = await Incident.find({ service: req.service._id }).sort({ createdAt: -1 });
  res.json(incidents);
};

exports.create = async (req, res) => {
  const { title, description, severity } = req.body;
  const incident = await Incident.create({
    service: req.service._id, title, description, severity,
  });
  res.status(201).json(incident);
};

// Resolve an incident, but only if it belongs to one of this user's services
exports.resolve = async (req, res) => {
  const Service = require('../models/Service');
  const incident = await Incident.findById(req.params.incidentId);
  if (!incident) return res.status(404).json({ message: 'Incident not found' });

  const service = await Service.findOne({ _id: incident.service, owner: req.user._id });
  if (!service) return res.status(404).json({ message: 'Incident not found' });

  if (incident.status === 'resolved') {
    return res.status(400).json({ message: 'Incident already resolved' });
  }
  // INTERVIEW: possible change -> allow re-opening an incident, or record who resolved it (resolvedBy: req.user._id).
  incident.status = 'resolved';
  incident.resolvedAt = new Date();
  await incident.save();
  res.json(incident);
};
