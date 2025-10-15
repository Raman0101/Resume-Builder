const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Template name is required'],
    unique: true,
    trim: true,
    maxlength: [100, 'Template name cannot exceed 100 characters']
  },
  displayName: {
    type: String,
    required: [true, 'Display name is required'],
    trim: true,
    maxlength: [100, 'Display name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['professional', 'creative', 'academic', 'minimal', 'modern', 'executive'],
    default: 'professional'
  },
  filePath: {
    type: String,
    required: [true, 'Template file path is required'],
    trim: true
  },
  previewImage: {
    type: String,
    required: [true, 'Preview image is required'],
    trim: true
  },
  thumbnailImage: {
    type: String,
    trim: true
  },
  // Template configuration
  config: {
    // LaTeX engine to use
    engine: {
      type: String,
      enum: ['pdflatex', 'xelatex', 'lualatex', 'html-pdf'],
      default: 'html-pdf'
    },
    // Required packages
    packages: [{
      name: { type: String, required: true, trim: true },
      options: { type: String, trim: true }
    }],
    // Template variables and their types
    variables: [{
      name: { type: String, required: true, trim: true },
      type: { 
        type: String, 
        enum: ['string', 'array', 'object', 'date', 'boolean'],
        required: true 
      },
      required: { type: Boolean, default: false },
      description: { type: String, trim: true }
    }],
    // Page size and orientation
    pageSize: {
      type: String,
      enum: ['A4', 'Letter', 'Legal'],
      default: 'A4'
    },
    orientation: {
      type: String,
      enum: ['portrait', 'landscape'],
      default: 'portrait'
    },
    // Font settings
    font: {
      family: { type: String, default: 'Latin Modern' },
      size: { type: String, default: '11pt' }
    },
    // Color scheme
    colors: {
      primary: { type: String, default: '#2C3E50' },
      secondary: { type: String, default: '#34495E' },
      accent: { type: String, default: '#3498DB' }
    }
  },
  // Template features
  features: {
    supportsPhoto: { type: Boolean, default: false },
    supportsMultiplePages: { type: Boolean, default: false },
    supportsCustomSections: { type: Boolean, default: true },
    supportsColorCustomization: { type: Boolean, default: false },
    supportsFontCustomization: { type: Boolean, default: false }
  },
  // Usage statistics
  stats: {
    downloadCount: { type: Number, default: 0 },
    generationCount: { type: Number, default: 0 },
    lastUsed: { type: Date, default: null }
  },
  // Template status
  isActive: {
    type: Boolean,
    default: true
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  version: {
    type: String,
    default: '1.0.0',
    trim: true
  },
  // Author information
  author: {
    name: { type: String, trim: true },
    email: { type: String, trim: true },
    website: { type: String, trim: true }
  },
  // License information
  license: {
    type: { type: String, default: 'MIT', trim: true },
    url: { type: String, trim: true }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
templateSchema.index({ name: 1 });
templateSchema.index({ category: 1 });
templateSchema.index({ isActive: 1 });
templateSchema.index({ isPremium: 1 });
templateSchema.index({ 'stats.downloadCount': -1 });

// Method to increment download count
templateSchema.methods.incrementDownloadCount = function() {
  this.stats.downloadCount += 1;
  this.stats.lastUsed = new Date();
  return this.save();
};

// Method to increment generation count
templateSchema.methods.incrementGenerationCount = function() {
  this.stats.generationCount += 1;
  this.stats.lastUsed = new Date();
  return this.save();
};

// Method to get public template data
templateSchema.methods.getPublicData = function() {
  return {
    id: this._id,
    name: this.name,
    displayName: this.displayName,
    description: this.description,
    category: this.category,
    previewImage: this.previewImage,
    thumbnailImage: this.thumbnailImage,
    config: {
      engine: this.config.engine,
      pageSize: this.config.pageSize,
      orientation: this.config.orientation,
      font: this.config.font,
      colors: this.config.colors
    },
    features: this.features,
    stats: {
      downloadCount: this.stats.downloadCount,
      generationCount: this.stats.generationCount
    },
    isActive: this.isActive,
    isPremium: this.isPremium,
    version: this.version,
    author: this.author,
    license: this.license,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// Static method to find active templates
templateSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ 'stats.downloadCount': -1 });
};

// Static method to find by category
templateSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true }).sort({ 'stats.downloadCount': -1 });
};

// Static method to find free templates
templateSchema.statics.findFree = function() {
  return this.find({ isActive: true, isPremium: false }).sort({ 'stats.downloadCount': -1 });
};

module.exports = mongoose.model('Template', templateSchema);

