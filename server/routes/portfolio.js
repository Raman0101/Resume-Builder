const express = require('express');
const { body, validationResult } = require('express-validator');
const Portfolio = require('../models/Portfolio');
const User = require('../models/User');
const { authenticateToken, checkPortfolioOwnership } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const portfolioValidation = [
  body('title')
    .notEmpty()
    .withMessage('Portfolio title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('data.hero.name')
    .notEmpty()
    .withMessage('Hero name is required'),
  body('data.hero.title')
    .notEmpty()
    .withMessage('Hero title is required')
];

// @route   GET /api/portfolio
// @desc    Get portfolio for authenticated user
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ userId: req.user._id });
    
    if (!portfolio) {
      return res.status(404).json({
        message: 'Portfolio not found'
      });
    }

    res.json({
      message: 'Portfolio retrieved successfully',
      portfolio: portfolio.getPublicData()
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({
      message: 'Failed to retrieve portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/portfolio/:username
// @desc    Get public portfolio by username
// @access  Public
router.get('/:username', async (req, res) => {
  try {
    const { username } = req.params;

    const portfolio = await Portfolio.findByUsername(username);
    if (!portfolio) {
      return res.status(404).json({
        message: 'Portfolio not found'
      });
    }

    if (!portfolio.isPublished || !portfolio.isPublic) {
      return res.status(404).json({
        message: 'Portfolio is not published'
      });
    }

    // Increment view count
    await portfolio.incrementViewCount();

    res.json({
      message: 'Portfolio retrieved successfully',
      portfolio: portfolio.getPublicData()
    });
  } catch (error) {
    console.error('Get public portfolio error:', error);
    res.status(500).json({
      message: 'Failed to retrieve portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/portfolio
// @desc    Create or update portfolio
// @access  Private
router.post('/', authenticateToken, portfolioValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, data, theme, seo, isPublished, isPublic } = req.body;

    // Check if portfolio already exists
    let portfolio = await Portfolio.findOne({ userId: req.user._id });

    if (portfolio) {
      // Update existing portfolio
      portfolio.title = title;
      portfolio.data = { ...portfolio.data, ...data };
      portfolio.theme = { ...portfolio.theme, ...theme };
      portfolio.seo = { ...portfolio.seo, ...seo };
      portfolio.isPublished = isPublished !== undefined ? isPublished : portfolio.isPublished;
      portfolio.isPublic = isPublic !== undefined ? isPublic : portfolio.isPublic;
      
      if (isPublished && isPublic) {
        portfolio.publishedUrl = `${process.env.FRONTEND_URL}/${req.user.username}/portfolio`;
      }

      await portfolio.save();

      res.json({
        message: 'Portfolio updated successfully',
        portfolio: portfolio.getPublicData()
      });
    } else {
      // Create new portfolio
      portfolio = new Portfolio({
        userId: req.user._id,
        username: req.user.username,
        title,
        data,
        theme: theme || {},
        seo: seo || {},
        isPublished: isPublished || false,
        isPublic: isPublic || false,
        publishedUrl: (isPublished && isPublic) ? 
          `${process.env.FRONTEND_URL}/${req.user.username}/portfolio` : null
      });

      await portfolio.save();

      res.status(201).json({
        message: 'Portfolio created successfully',
        portfolio: portfolio.getPublicData()
      });
    }
  } catch (error) {
    console.error('Create/Update portfolio error:', error);
    res.status(500).json({
      message: 'Failed to create/update portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/portfolio/:username
// @desc    Update portfolio by username
// @access  Private
router.put('/:username', authenticateToken, checkPortfolioOwnership, portfolioValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, data, theme, seo, isPublished, isPublic } = req.body;
    const portfolio = req.portfolio;

    // Update portfolio
    portfolio.title = title;
    portfolio.data = { ...portfolio.data, ...data };
    portfolio.theme = { ...portfolio.theme, ...theme };
    portfolio.seo = { ...portfolio.seo, ...seo };
    portfolio.isPublished = isPublished !== undefined ? isPublished : portfolio.isPublished;
    portfolio.isPublic = isPublic !== undefined ? isPublic : portfolio.isPublic;
    
    if (isPublished && isPublic) {
      portfolio.publishedUrl = `${process.env.FRONTEND_URL}/${req.user.username}/portfolio`;
    }

    await portfolio.save();

    res.json({
      message: 'Portfolio updated successfully',
      portfolio: portfolio.getPublicData()
    });
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({
      message: 'Failed to update portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/portfolio/:username
// @desc    Delete portfolio
// @access  Private
router.delete('/:username', authenticateToken, checkPortfolioOwnership, async (req, res) => {
  try {
    await Portfolio.findByIdAndDelete(req.portfolio._id);

    res.json({
      message: 'Portfolio deleted successfully'
    });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({
      message: 'Failed to delete portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/portfolio/:username/publish
// @desc    Publish portfolio
// @access  Private
router.post('/:username/publish', authenticateToken, checkPortfolioOwnership, async (req, res) => {
  try {
    const portfolio = req.portfolio;

    portfolio.isPublished = true;
    portfolio.isPublic = true;
    portfolio.publishedUrl = `${process.env.FRONTEND_URL}/${req.user.username}/portfolio`;

    await portfolio.save();

    res.json({
      message: 'Portfolio published successfully',
      portfolio: portfolio.getPublicData()
    });
  } catch (error) {
    console.error('Publish portfolio error:', error);
    res.status(500).json({
      message: 'Failed to publish portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/portfolio/:username/unpublish
// @desc    Unpublish portfolio
// @access  Private
router.post('/:username/unpublish', authenticateToken, checkPortfolioOwnership, async (req, res) => {
  try {
    const portfolio = req.portfolio;

    portfolio.isPublished = false;
    portfolio.isPublic = false;
    portfolio.publishedUrl = null;

    await portfolio.save();

    res.json({
      message: 'Portfolio unpublished successfully',
      portfolio: portfolio.getPublicData()
    });
  } catch (error) {
    console.error('Unpublish portfolio error:', error);
    res.status(500).json({
      message: 'Failed to unpublish portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/portfolio/:username/preview
// @desc    Preview portfolio (even if not published)
// @access  Private
router.get('/:username/preview', authenticateToken, checkPortfolioOwnership, async (req, res) => {
  try {
    const portfolio = req.portfolio;

    res.json({
      message: 'Portfolio preview retrieved successfully',
      portfolio: portfolio.getPublicData()
    });
  } catch (error) {
    console.error('Preview portfolio error:', error);
    res.status(500).json({
      message: 'Failed to preview portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/portfolio/generate-from-resume
// @desc    Generate portfolio from resume data
// @access  Private
router.post('/generate-from-resume', authenticateToken, async (req, res) => {
  try {
    const { resumeId } = req.body;

    if (!resumeId) {
      return res.status(400).json({
        message: 'Resume ID is required'
      });
    }

    // Get resume data
    const Resume = require('../models/Resume');
    const resume = await Resume.findOne({ 
      _id: resumeId, 
      userId: req.user._id 
    });

    if (!resume) {
      return res.status(404).json({
        message: 'Resume not found'
      });
    }

    // Generate portfolio data from resume
    const portfolioData = {
      hero: {
        name: `${resume.data.personalInfo.firstName} ${resume.data.personalInfo.lastName}`,
        title: resume.data.personalInfo.title || 'Professional',
        subtitle: resume.data.summary,
        email: resume.data.personalInfo.email,
        phone: resume.data.personalInfo.phone,
        website: resume.data.personalInfo.website,
        linkedin: resume.data.personalInfo.linkedin,
        github: resume.data.personalInfo.github
      },
      about: {
        title: 'About Me',
        content: resume.data.summary
      },
      skills: {
        title: 'Skills',
        categories: resume.data.skills || []
      },
      experience: {
        title: 'Experience',
        items: resume.data.workExperience || []
      },
      projects: {
        title: 'Projects',
        items: resume.data.projects || []
      },
      education: {
        title: 'Education',
        items: resume.data.education || []
      },
      certifications: {
        title: 'Certifications',
        items: resume.data.certifications || []
      },
      contact: {
        title: 'Contact',
        email: resume.data.personalInfo.email,
        phone: resume.data.personalInfo.phone,
        address: resume.data.personalInfo.address,
        socialLinks: [
          ...(resume.data.personalInfo.linkedin ? [{
            platform: 'LinkedIn',
            url: resume.data.personalInfo.linkedin,
            icon: 'linkedin'
          }] : []),
          ...(resume.data.personalInfo.github ? [{
            platform: 'GitHub',
            url: resume.data.personalInfo.github,
            icon: 'github'
          }] : []),
          ...(resume.data.personalInfo.website ? [{
            platform: 'Website',
            url: resume.data.personalInfo.website,
            icon: 'globe'
          }] : [])
        ]
      }
    };

    res.json({
      message: 'Portfolio data generated from resume successfully',
      portfolioData
    });
  } catch (error) {
    console.error('Generate portfolio from resume error:', error);
    res.status(500).json({
      message: 'Failed to generate portfolio from resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

