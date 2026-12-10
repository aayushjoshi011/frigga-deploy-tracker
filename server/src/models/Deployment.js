const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
    version: { type: String, required: true, trim: true },
    status: { type: String, enum: ['success', 'failed', 'rolled_back'], required: true },
    notes: { type: String, trim: true, default: '' },
    deployedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deployment', deploymentSchema);
