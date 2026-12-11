const Service = require('../models/Service');
const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');

exports.summary = async (req, res) => {
  const services = await Service.find({ owner: req.user._id });
  const ids = services.map((s) => s._id);

  // INTERVIEW: "Why Promise.all?" -> the three queries are independent, so they run in parallel instead of one after another. Aggregate = group deployments by status in the database.
  const [recentDeployments, openIncidents, deployCounts] = await Promise.all([
    Deployment.find({ service: { $in: ids } }).sort({ deployedAt: -1 }).limit(10).populate('service', 'name environment'),
    Incident.find({ service: { $in: ids }, status: 'open' }).sort({ createdAt: -1 }).populate('service', 'name'),
    Deployment.aggregate([
      { $match: { service: { $in: ids } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const statusCounts = { healthy: 0, degraded: 0, down: 0 };
  services.forEach((s) => { statusCounts[s.status] += 1; });

  const deployStats = { success: 0, failed: 0, rolled_back: 0 };
  deployCounts.forEach((d) => { deployStats[d._id] = d.count; });

  res.json({
    totalServices: services.length,
    statusCounts,
    deployStats,
    openIncidentCount: openIncidents.length,
    openIncidents,
    recentDeployments,
  });
};
