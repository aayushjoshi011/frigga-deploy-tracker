const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    environment: { type: String, enum: ['development', 'staging', 'production'], default: 'production' },
    repoUrl: { type: String, trim: true, default: '' },
    healthUrl: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['healthy', 'degraded', 'down'], default: 'healthy' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
