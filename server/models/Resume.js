const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  templateId: {
    type: String,
    required: [true, 'Template ID is required'],
    trim: true
  },
  templateName: {
    type: String,
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Resume title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  data: {
    // Personal Information
    personalInfo: {
      firstName: { type: String, trim: true },
      lastName: { type: String, trim: true },
      email: { type: String, trim: true },
      phone: { type: String, trim: true },
      address: {
        street: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        zipCode: { type: String, trim: true },
        country: { type: String, trim: true }
      },
      website: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      github: { type: String, trim: true }
    },
    
    // Professional Summary
    summary: {
      type: String,
      maxlength: [1000, 'Summary cannot exceed 1000 characters']
    },
    
    // Work Experience
    workExperience: [{
      company: { type: String, required: true, trim: true },
      position: { type: String, required: true, trim: true },
      location: { type: String, trim: true },
      startDate: { type: Date, required: true },
      endDate: { type: Date },
      current: { type: Boolean, default: false },
      description: { type: String, trim: true },
      achievements: [{ type: String, trim: true }]
    }],
    
    // Education
    education: [{
      institution: { type: String, required: true, trim: true },
      degree: { type: String, required: true, trim: true },
      field: { type: String, trim: true },
      location: { type: String, trim: true },
      startDate: { type: Date, required: true },
      endDate: { type: Date },
      current: { type: Boolean, default: false },
      gpa: { type: String, trim: true },
      description: { type: String, trim: true }
    }],
    
    // Skills
    skills: [{
      category: { type: String, required: true, trim: true },
      items: [{ type: String, trim: true }]
    }],
    
    // Projects
    projects: [{
      name: { type: String, required: true, trim: true },
      description: { type: String, trim: true },
      technologies: [{ type: String, trim: true }],
      startDate: { type: Date },
      endDate: { type: Date },
      current: { type: Boolean, default: false },
      url: { type: String, trim: true },
      github: { type: String, trim: true },
      achievements: [{ type: String, trim: true }]
    }],
    
    // Certifications
    certifications: [{
      name: { type: String, required: true, trim: true },
      issuer: { type: String, required: true, trim: true },
      date: { type: Date, required: true },
      expiryDate: { type: Date },
      credentialId: { type: String, trim: true },
      url: { type: String, trim: true }
    }],
    
    // Languages
    languages: [{
      language: { type: String, required: true, trim: true },
      proficiency: { 
        type: String, 
        enum: ['Beginner', 'Intermediate', 'Advanced', 'Native'],
        required: true 
      }
    }],
    
    // Additional Information
    additionalInfo: {
      interests: [{ type: String, trim: true }],
      volunteerWork: [{
        organization: { type: String, trim: true },
        role: { type: String, trim: true },
        startDate: { type: Date },
        endDate: { type: Date },
        description: { type: String, trim: true }
      }],
      publications: [{
        title: { type: String, trim: true },
        publisher: { type: String, trim: true },
        date: { type: Date },
        url: { type: String, trim: true }
      }]
    }
  },
  
  // PDF Generation
  pdfUrl: {
    type: String,
    default: null
  },
  lastGenerated: {
    type: Date,
    default: null
  },
  
  // Status
  isPublished: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
resumeSchema.index({ userId: 1 });
resumeSchema.index({ templateId: 1 });
resumeSchema.index({ isPublished: 1 });
resumeSchema.index({ isPublic: 1 });
resumeSchema.index({ createdAt: -1 });

// Virtual for full name
resumeSchema.virtual('data.personalInfo.fullName').get(function() {
  const { firstName, lastName } = this.data.personalInfo || {};
  return [firstName, lastName].filter(Boolean).join(' ');
});

// Method to get public resume data
resumeSchema.methods.getPublicData = function() {
  return {
    id: this._id,
    title: this.title,
    templateId: this.templateId,
    data: this.data,
    pdfUrl: this.pdfUrl,
    lastGenerated: this.lastGenerated,
    isPublished: this.isPublished,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

// Static method to find published resumes
resumeSchema.statics.findPublished = function() {
  return this.find({ isPublished: true, isPublic: true });
};

// Static method to find by user
resumeSchema.statics.findByUser = function(userId) {
  return this.find({ userId }).sort({ updatedAt: -1 });
};

module.exports = mongoose.model('Resume', resumeSchema);

