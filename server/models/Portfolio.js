const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    lowercase: true
  },
  title: {
    type: String,
    required: [true, 'Portfolio title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  
  // Portfolio Data
  data: {
    // Hero Section
    hero: {
      name: { type: String, required: true, trim: true },
      title: { type: String, required: true, trim: true },
      subtitle: { type: String, trim: true },
      profileImage: { type: String, trim: true },
      backgroundImage: { type: String, trim: true },
      ctaText: { type: String, trim: true },
      ctaLink: { type: String, trim: true }
    },
    
    // About Section
    about: {
      title: { type: String, trim: true },
      content: { type: String, trim: true },
      image: { type: String, trim: true }
    },
    
    // Skills Section
    skills: {
      title: { type: String, trim: true },
      categories: [{
        name: { type: String, required: true, trim: true },
        skills: [{ type: String, trim: true }],
        icon: { type: String, trim: true }
      }]
    },
    
    // Experience Section
    experience: {
      title: { type: String, trim: true },
      items: [{
        company: { type: String, required: true, trim: true },
        position: { type: String, required: true, trim: true },
        location: { type: String, trim: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date },
        current: { type: Boolean, default: false },
        description: { type: String, trim: true },
        achievements: [{ type: String, trim: true }],
        logo: { type: String, trim: true }
      }]
    },
    
    // Projects Section
    projects: {
      title: { type: String, trim: true },
      items: [{
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        technologies: [{ type: String, trim: true }],
        startDate: { type: Date },
        endDate: { type: Date },
        current: { type: Boolean, default: false },
        url: { type: String, trim: true },
        github: { type: String, trim: true },
        image: { type: String, trim: true },
        featured: { type: Boolean, default: false }
      }]
    },
    
    // Education Section
    education: {
      title: { type: String, trim: true },
      items: [{
        institution: { type: String, required: true, trim: true },
        degree: { type: String, required: true, trim: true },
        field: { type: String, trim: true },
        location: { type: String, trim: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date },
        current: { type: Boolean, default: false },
        gpa: { type: String, trim: true },
        description: { type: String, trim: true },
        logo: { type: String, trim: true }
      }]
    },
    
    // Certifications Section
    certifications: {
      title: { type: String, trim: true },
      items: [{
        name: { type: String, required: true, trim: true },
        issuer: { type: String, required: true, trim: true },
        date: { type: Date, required: true },
        expiryDate: { type: Date },
        credentialId: { type: String, trim: true },
        url: { type: String, trim: true },
        logo: { type: String, trim: true }
      }]
    },
    
    // Contact Section
    contact: {
      title: { type: String, trim: true },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
      address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        zipCode: { type: String, trim: true },
        country: { type: String, trim: true }
      },
      socialLinks: [{
        platform: { type: String, required: true, trim: true },
        url: { type: String, required: true, trim: true },
        icon: { type: String, trim: true }
      }]
    },
    
    // Blog/Articles Section (Optional)
    blog: {
      title: { type: String, trim: true },
      items: [{
        title: { type: String, required: true, trim: true },
        excerpt: { type: String, trim: true },
        content: { type: String, trim: true },
        publishedDate: { type: Date, required: true },
        url: { type: String, trim: true },
        image: { type: String, trim: true },
        tags: [{ type: String, trim: true }]
      }]
    }
  },
  
  // Styling and Theme
  theme: {
    primaryColor: { type: String, default: '#3B82F6' },
    secondaryColor: { type: String, default: '#1E40AF' },
    accentColor: { type: String, default: '#F59E0B' },
    backgroundColor: { type: String, default: '#FFFFFF' },
    textColor: { type: String, default: '#1F2937' },
    fontFamily: { type: String, default: 'Inter' },
    layout: { 
      type: String, 
      enum: ['modern', 'classic', 'minimal', 'creative'],
      default: 'modern'
    }
  },
  
  // SEO and Meta
  seo: {
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    metaKeywords: [{ type: String, trim: true }],
    ogImage: { type: String, trim: true }
  },
  
  // Status and URLs
  isPublished: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  publishedUrl: {
    type: String,
    trim: true
  },
  
  // Analytics (Optional)
  analytics: {
    viewCount: { type: Number, default: 0 },
    lastViewed: { type: Date, default: null }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
portfolioSchema.index({ userId: 1 });
portfolioSchema.index({ username: 1 });
portfolioSchema.index({ isPublished: 1 });
portfolioSchema.index({ isPublic: 1 });
portfolioSchema.index({ publishedUrl: 1 });

// Method to get public portfolio data
portfolioSchema.methods.getPublicData = function() {
  return {
    id: this._id,
    username: this.username,
    title: this.title,
    data: this.data,
    theme: this.theme,
    seo: this.seo,
    isPublished: this.isPublished,
    publishedUrl: this.publishedUrl,
    analytics: {
      viewCount: this.analytics.viewCount
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// Method to increment view count
portfolioSchema.methods.incrementViewCount = function() {
  this.analytics.viewCount += 1;
  this.analytics.lastViewed = new Date();
  return this.save();
};

// Static method to find published portfolios
portfolioSchema.statics.findPublished = function() {
  return this.find({ isPublished: true, isPublic: true });
};

// Static method to find by username
portfolioSchema.statics.findByUsername = function(username) {
  return this.findOne({ username: username.toLowerCase() });
};

// Static method to find by user
portfolioSchema.statics.findByUser = function(userId) {
  return this.find({ userId }).sort({ updatedAt: -1 });
};

module.exports = mongoose.model('Portfolio', portfolioSchema);

