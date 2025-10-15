const express = require('express');
const { body, validationResult } = require('express-validator');
const Resume = require('../models/Resume');
const { authenticateToken, checkOwnership } = require('../middleware/auth');
const htmlPdfService = require('../services/htmlPdfService');

const router = express.Router();

// Validation rules
const resumeValidation = [
  body('title')
    .notEmpty()
    .withMessage('Resume title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('templateId')
    .notEmpty()
    .withMessage('Template ID is required'),
  body('data.personalInfo.firstName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  body('data.personalInfo.lastName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),
  body('data.personalInfo.email')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) {
        return true; // Allow empty values
      }
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); // Validate email format if provided
    })
    .withMessage('Please provide a valid email')
    .if(body('data.personalInfo.email').notEmpty())
    .normalizeEmail()
];

// @route   GET /api/resumes
// @desc    Get all resumes for authenticated user
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const resumes = await Resume.findByUser(req.user._id);
    
    res.json({
      message: 'Resumes retrieved successfully',
      resumes: resumes.map(resume => resume.getPublicData())
    });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({
      message: 'Failed to retrieve resumes',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/resumes/:id
// @desc    Get specific resume by ID
// @access  Private
router.get('/:id', authenticateToken, checkOwnership(Resume), async (req, res) => {
  try {
    res.json({
      message: 'Resume retrieved successfully',
      resume: req.resource.getPublicData()
    });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({
      message: 'Failed to retrieve resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/resumes
// @desc    Create a new resume
// @access  Private
router.post('/', authenticateToken, resumeValidation, async (req, res) => {
  try {
    console.log('Resume creation request:', {
      body: req.body,
      user: req.user ? req.user._id : 'No user'
    });

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, templateId, templateName, data } = req.body;

    // Create new resume
    const resume = new Resume({
      userId: req.user._id,
      title,
      templateId,
      templateName,
      data
    });

    await resume.save();

    res.status(201).json({
      message: 'Resume created successfully',
      resume: resume.getPublicData()
    });
  } catch (error) {
    console.error('Create resume error:', error);
    res.status(500).json({
      message: 'Failed to create resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   PUT /api/resumes/:id
// @desc    Update a resume
// @access  Private
router.put('/:id', authenticateToken, checkOwnership(Resume), resumeValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, templateId, data, isPublished, isPublic } = req.body;

    // Update resume
    const updatedResume = await Resume.findByIdAndUpdate(
      req.params.id,
      {
        title,
        templateId,
        data,
        isPublished,
        isPublic
      },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Resume updated successfully',
      resume: updatedResume.getPublicData()
    });
  } catch (error) {
    console.error('Update resume error:', error);
    res.status(500).json({
      message: 'Failed to update resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/resumes/:id
// @desc    Delete a resume
// @access  Private
router.delete('/:id', authenticateToken, checkOwnership(Resume), async (req, res) => {
  try {
    await Resume.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      message: 'Failed to delete resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/resumes/:id/generate
// @desc    Generate PDF for a resume
// @access  Private
router.post('/:id/generate', authenticateToken, checkOwnership(Resume), async (req, res) => {
  try {
    const resume = req.resource;

    // Generate PDF using HTML service
    const pdfResult = await htmlPdfService.generatePDF(resume);

    if (pdfResult.success) {
      // Update resume with PDF URL
      resume.pdfUrl = pdfResult.pdfUrl;
      resume.lastGenerated = new Date();
      await resume.save();

      res.json({
        message: 'PDF generated successfully',
        pdfUrl: pdfResult.pdfUrl,
        resume: resume.getPublicData()
      });
    } else {
      res.status(500).json({
        message: 'PDF generation failed',
        error: pdfResult.error
      });
    }
  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({
      message: 'Failed to generate PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/resumes/:id/download
// @desc    Download PDF for a resume
// @access  Private
router.get('/:id/download', authenticateToken, checkOwnership(Resume), async (req, res) => {
  try {
    const resume = req.resource;

    if (!resume.pdfUrl) {
      return res.status(404).json({
        message: 'PDF not generated yet. Please generate PDF first.'
      });
    }

    // Redirect to PDF URL or serve file directly
    res.redirect(resume.pdfUrl);
  } catch (error) {
    console.error('Download PDF error:', error);
    res.status(500).json({
      message: 'Failed to download PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/resumes/:id/duplicate
// @desc    Duplicate a resume
// @access  Private
router.post('/:id/duplicate', authenticateToken, checkOwnership(Resume), async (req, res) => {
  try {
    const originalResume = req.resource;
    const { title } = req.body;

    // Create duplicate resume
    const duplicateResume = new Resume({
      userId: req.user._id,
      title: title || `${originalResume.title} (Copy)`,
      templateId: originalResume.templateId,
      templateName: originalResume.templateName,
      data: originalResume.data
    });

    await duplicateResume.save();

    res.status(201).json({
      message: 'Resume duplicated successfully',
      resume: duplicateResume.getPublicData()
    });
  } catch (error) {
    console.error('Duplicate resume error:', error);
    res.status(500).json({
      message: 'Failed to duplicate resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/resumes/public/:username
// @desc    Get public resume by username
// @access  Public
router.get('/public/:username', async (req, res) => {
  try {
    const { username } = req.params;

    // Find user by username
    const User = require('../models/User');
    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Find published resume for user
    const resume = await Resume.findOne({
      userId: user._id,
      isPublished: true,
      isPublic: true
    }).sort({ updatedAt: -1 });

    if (!resume) {
      return res.status(404).json({
        message: 'No published resume found for this user'
      });
    }

    res.json({
      message: 'Public resume retrieved successfully',
      resume: resume.getPublicData(),
      user: user.getPublicProfile()
    });
  } catch (error) {
    console.error('Get public resume error:', error);
    res.status(500).json({
      message: 'Failed to retrieve public resume',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

