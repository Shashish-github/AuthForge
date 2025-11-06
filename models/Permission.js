const mongoose = require('mongoose');

const PermissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a permission name'],
    unique: true,
    trim: true,
    maxlength: [50, 'Permission name cannot be more than 50 characters']
  },
  resource: {
    type: String,
    required: [true, 'Please add a resource'],
    trim: true
  },
  action: {
    type: String,
    required: [true, 'Please add an action'],
    enum: ['create', 'read', 'update', 'delete', 'manage'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [200, 'Description cannot be more than 200 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create a compound index on resource and action for faster lookups
PermissionSchema.index({ resource: 1, action: 1 }, { unique: true });

module.exports = mongoose.model('Permission', PermissionSchema);