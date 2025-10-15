const express = require('express');
const Template = require('../models/Template');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/templates
// @desc    Get all active templates
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, free } = req.query;
    
    let query = { isActive: true };
    
    if (category) {
      query.category = category;
    }
    
    if (free === 'true') {
      query.isPremium = false;
    }

    const templates = await Template.find(query).sort({ 'stats.downloadCount': -1 });
    
    res.json({
      message: 'Templates retrieved successfully',
      templates: templates.map(template => template.getPublicData())
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      message: 'Failed to retrieve templates',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/templates/categories
// @desc    Get all template categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Template.distinct('category', { isActive: true });
    
    res.json({
      message: 'Categories retrieved successfully',
      categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      message: 'Failed to retrieve categories',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/templates/:id
// @desc    Get specific template by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        message: 'Template not found'
      });
    }

    if (!template.isActive) {
      return res.status(404).json({
        message: 'Template is not available'
      });
    }

    res.json({
      message: 'Template retrieved successfully',
      template: template.getPublicData()
    });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({
      message: 'Failed to retrieve template',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/templates/:id/download
// @desc    Track template download
// @access  Public
router.post('/:id/download', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        message: 'Template not found'
      });
    }

    if (!template.isActive) {
      return res.status(404).json({
        message: 'Template is not available'
      });
    }

    // Increment download count
    await template.incrementDownloadCount();

    res.json({
      message: 'Download tracked successfully',
      template: template.getPublicData()
    });
  } catch (error) {
    console.error('Track download error:', error);
    res.status(500).json({
      message: 'Failed to track download',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/templates/:id/generate
// @desc    Track template generation
// @access  Private
router.post('/:id/generate', authenticateToken, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        message: 'Template not found'
      });
    }

    if (!template.isActive) {
      return res.status(404).json({
        message: 'Template is not available'
      });
    }

    // Increment generation count
    await template.incrementGenerationCount();

    res.json({
      message: 'Generation tracked successfully',
      template: template.getPublicData()
    });
  } catch (error) {
    console.error('Track generation error:', error);
    res.status(500).json({
      message: 'Failed to track generation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/templates/:id/preview
// @desc    Get template preview image
// @access  Public
router.get('/:id/preview', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        message: 'Template not found'
      });
    }

    if (!template.previewImage) {
      return res.status(404).json({
        message: 'Preview image not available'
      });
    }

    // Redirect to preview image
    res.redirect(template.previewImage);
  } catch (error) {
    console.error('Get preview error:', error);
    res.status(500).json({
      message: 'Failed to get preview',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/templates/:id/thumbnail
// @desc    Get template thumbnail image
// @access  Public
router.get('/:id/thumbnail', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        message: 'Template not found'
      });
    }

    const imageUrl = template.thumbnailImage || template.previewImage;
    
    if (!imageUrl) {
      return res.status(404).json({
        message: 'Thumbnail image not available'
      });
    }

    // Redirect to thumbnail image
    res.redirect(imageUrl);
  } catch (error) {
    console.error('Get thumbnail error:', error);
    res.status(500).json({
      message: 'Failed to get thumbnail',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/templates/:id/content
// @desc    Get template LaTeX content
// @access  Public
router.get('/:id/content', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({
        message: 'Template not found'
      });
    }

    const fs = require('fs');
    const path = require('path');
    
    // Read the LaTeX template file
    const templatePath = path.join(__dirname, '..', template.filePath);
    
    if (!fs.existsSync(templatePath)) {
      return res.status(404).json({
        message: 'Template file not found'
      });
    }

    const content = fs.readFileSync(templatePath, 'utf8');
    
    res.setHeader('Content-Type', 'text/plain');
    res.send(content);
  } catch (error) {
    console.error('Get template content error:', error);
    res.status(500).json({
      message: 'Failed to get template content',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

