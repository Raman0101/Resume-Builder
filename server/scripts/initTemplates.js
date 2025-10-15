const mongoose = require('mongoose');
const Template = require('../models/Template');
require('dotenv').config();

const templates = [
  {
    name: 'modern',
    displayName: 'Modern CV',
    description: 'Clean and contemporary design with professional layout',
    category: 'professional',
    filePath: 'templates/html/simple.html',
    previewImage: 'https://via.placeholder.com/400x600/3B82F6/FFFFFF?text=Modern+CV',
    thumbnailImage: 'https://via.placeholder.com/200x300/3B82F6/FFFFFF?text=Modern',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'moderncv', options: 'classic' },
        { name: 'fontawesome' },
        { name: 'geometry', options: 'scale=0.85' }
      ],
      pageSize: 'A4',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#2C3E50',
        secondary: '#34495E',
        accent: '#3498DB'
      }
    },
    features: {
      supportsPhoto: true,
      supportsMultiplePages: false,
      supportsCustomSections: true,
      supportsColorCustomization: false,
      supportsFontCustomization: false
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  {
    name: 'simple',
    displayName: 'Simple Resume',
    description: 'Minimalist and elegant design perfect for any profession',
    category: 'minimal',
    filePath: 'templates/html/simple.html',
    previewImage: 'https://via.placeholder.com/400x600/10B981/FFFFFF?text=Simple+Resume',
    thumbnailImage: 'https://via.placeholder.com/200x300/10B981/FFFFFF?text=Simple',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'article' },
        { name: 'geometry', options: 'margin=0.75in' },
        { name: 'titlesec' },
        { name: 'enumitem' },
        { name: 'hyperref' },
        { name: 'xcolor' }
      ],
      pageSize: 'Letter',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#1F2937',
        secondary: '#6B7280',
        accent: '#3B82F6'
      }
    },
    features: {
      supportsPhoto: false,
      supportsMultiplePages: false,
      supportsCustomSections: true,
      supportsColorCustomization: true,
      supportsFontCustomization: true
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  {
    name: 'professional',
    displayName: 'Professional CV',
    description: 'Traditional business style with modern touches',
    category: 'professional',
    filePath: 'templates/html/professional.html',
    previewImage: 'https://via.placeholder.com/400x600/7C3AED/FFFFFF?text=Professional+CV',
    thumbnailImage: 'https://via.placeholder.com/200x300/7C3AED/FFFFFF?text=Professional',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'article' },
        { name: 'geometry', options: 'margin=0.75in' },
        { name: 'titlesec' },
        { name: 'enumitem' },
        { name: 'hyperref' },
        { name: 'xcolor' },
        { name: 'fontawesome' },
        { name: 'array' }
      ],
      pageSize: 'Letter',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#191970',
        secondary: '#4682B4',
        accent: '#FF8C00'
      }
    },
    features: {
      supportsPhoto: true,
      supportsMultiplePages: false,
      supportsCustomSections: true,
      supportsColorCustomization: true,
      supportsFontCustomization: true
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  {
    name: 'classic',
    displayName: 'Classic Professional',
    description: 'Clean single-column layout with professional typography and clear section separation',
    category: 'professional',
    filePath: 'templates/html/simple.html',
    previewImage: 'https://via.placeholder.com/400x600/374151/FFFFFF?text=Classic+Professional',
    thumbnailImage: 'https://via.placeholder.com/200x300/374151/FFFFFF?text=Classic',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'article' },
        { name: 'geometry', options: 'margin=0.75in' },
        { name: 'titlesec' },
        { name: 'enumitem' },
        { name: 'hyperref' },
        { name: 'xcolor' },
        { name: 'array' },
        { name: 'tabularx' }
      ],
      pageSize: 'Letter',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#374151',
        secondary: '#6B7280',
        accent: '#1F2937'
      }
    },
    features: {
      supportsPhoto: false,
      supportsMultiplePages: false,
      supportsCustomSections: true,
      supportsColorCustomization: true,
      supportsFontCustomization: true
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  {
    name: 'executive',
    displayName: 'Executive Resume',
    description: 'Sophisticated design with dark header bar and professional layout for senior positions',
    category: 'executive',
    filePath: 'templates/html/professional.html',
    previewImage: 'https://via.placeholder.com/400x600/1F2937/FFFFFF?text=Executive+Resume',
    thumbnailImage: 'https://via.placeholder.com/200x300/1F2937/FFFFFF?text=Executive',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'article' },
        { name: 'geometry', options: 'margin=0.75in' },
        { name: 'titlesec' },
        { name: 'enumitem' },
        { name: 'hyperref' },
        { name: 'xcolor' },
        { name: 'array' },
        { name: 'tabularx' },
        { name: 'colortbl' }
      ],
      pageSize: 'Letter',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#1F2937',
        secondary: '#374151',
        accent: '#6B7280'
      }
    },
    features: {
      supportsPhoto: false,
      supportsMultiplePages: false,
      supportsCustomSections: true,
      supportsColorCustomization: true,
      supportsFontCustomization: true
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  {
    name: 'creative',
    displayName: 'Creative Professional',
    description: 'Modern design with clean typography and subtle styling for creative professionals',
    category: 'creative',
    filePath: 'templates/html/simple.html',
    previewImage: 'https://via.placeholder.com/400x600/059669/FFFFFF?text=Creative+Professional',
    thumbnailImage: 'https://via.placeholder.com/200x300/059669/FFFFFF?text=Creative',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'article' },
        { name: 'geometry', options: 'margin=0.75in' },
        { name: 'titlesec' },
        { name: 'enumitem' },
        { name: 'hyperref' },
        { name: 'xcolor' },
        { name: 'array' },
        { name: 'tabularx' },
        { name: 'fontspec' }
      ],
      pageSize: 'Letter',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#059669',
        secondary: '#10B981',
        accent: '#34D399'
      }
    },
    features: {
      supportsPhoto: true,
      supportsMultiplePages: false,
      supportsCustomSections: true,
      supportsColorCustomization: true,
      supportsFontCustomization: true
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  {
    name: 'academic',
    displayName: 'Academic CV',
    description: 'Formal academic layout perfect for researchers, professors, and academic professionals',
    category: 'academic',
    filePath: 'templates/html/academic.html',
    previewImage: 'https://via.placeholder.com/400x600/7C2D12/FFFFFF?text=Academic+CV',
    thumbnailImage: 'https://via.placeholder.com/200x300/7C2D12/FFFFFF?text=Academic',
    config: {
      engine: 'html-pdf',
      packages: [
        { name: 'article' },
        { name: 'geometry', options: 'margin=0.75in' },
        { name: 'titlesec' },
        { name: 'enumitem' },
        { name: 'hyperref' },
        { name: 'xcolor' },
        { name: 'array' },
        { name: 'tabularx' },
        { name: 'biblatex' }
      ],
      pageSize: 'Letter',
      orientation: 'portrait',
      font: {
        family: 'Latin Modern',
        size: '11pt'
      },
      colors: {
        primary: '#7C2D12',
        secondary: '#DC2626',
        accent: '#F97316'
      }
    },
    features: {
      supportsPhoto: false,
      supportsMultiplePages: true,
      supportsCustomSections: true,
      supportsColorCustomization: false,
      supportsFontCustomization: false
    },
    author: {
      name: 'Resume Builder Team',
      email: 'team@resumebuilder.com'
    },
    license: {
      type: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  }
];

async function initTemplates() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');

    // Clear existing templates
    await Template.deleteMany({});
    console.log('Cleared existing templates');

    // Insert new templates
    for (const templateData of templates) {
      const template = new Template(templateData);
      await template.save();
      console.log(`Created template: ${template.displayName}`);
    }

    console.log('Templates initialized successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing templates:', error);
    process.exit(1);
  }
}

// Run the script
initTemplates();

