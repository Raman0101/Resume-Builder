const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { authenticateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer storage for Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'resume-portfolio-builder',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [
      { width: 1200, height: 1200, crop: 'limit' },
      { quality: 'auto' }
    ]
  }
});

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 5 // Maximum 5 files per request
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Error handling middleware for multer
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'File too large. Maximum size is 5MB.',
        code: 'FILE_TOO_LARGE'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        message: 'Too many files. Maximum is 5 files per request.',
        code: 'TOO_MANY_FILES'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        message: 'Unexpected field name.',
        code: 'UNEXPECTED_FIELD'
      });
    }
  }
  
  if (error.message === 'Only image files are allowed') {
    return res.status(400).json({
      message: 'Only image files are allowed',
      code: 'INVALID_FILE_TYPE'
    });
  }
  
  next(error);
};

// @route   POST /api/upload/image
// @desc    Upload single image
// @access  Private
router.post('/image', authenticateToken, upload.single('image'), handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'No image file provided',
        code: 'NO_FILE'
      });
    }

    res.json({
      message: 'Image uploaded successfully',
      image: {
        url: req.file.path,
        publicId: req.file.filename,
        secureUrl: req.file.path,
        width: req.file.width,
        height: req.file.height,
        format: req.file.format,
        size: req.file.size
      }
    });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({
      message: 'Failed to upload image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/upload/images
// @desc    Upload multiple images
// @access  Private
router.post('/images', authenticateToken, upload.array('images', 5), handleUploadError, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: 'No image files provided',
        code: 'NO_FILES'
      });
    }

    const images = req.files.map(file => ({
      url: file.path,
      publicId: file.filename,
      secureUrl: file.path,
      width: file.width,
      height: file.height,
      format: file.format,
      size: file.size
    }));

    res.json({
      message: 'Images uploaded successfully',
      images,
      count: images.length
    });
  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({
      message: 'Failed to upload images',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/upload/profile-picture
// @desc    Upload profile picture with specific transformations
// @access  Private
router.post('/profile-picture', authenticateToken, upload.single('profilePicture'), handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'No profile picture provided',
        code: 'NO_FILE'
      });
    }

    // Generate different sizes for profile picture
    const transformations = {
      thumbnail: cloudinary.url(req.file.filename, {
        width: 150,
        height: 150,
        crop: 'fill',
        gravity: 'face',
        quality: 'auto'
      }),
      medium: cloudinary.url(req.file.filename, {
        width: 300,
        height: 300,
        crop: 'fill',
        gravity: 'face',
        quality: 'auto'
      }),
      large: cloudinary.url(req.file.filename, {
        width: 600,
        height: 600,
        crop: 'fill',
        gravity: 'face',
        quality: 'auto'
      })
    };

    res.json({
      message: 'Profile picture uploaded successfully',
      image: {
        url: req.file.path,
        publicId: req.file.filename,
        secureUrl: req.file.path,
        transformations,
        width: req.file.width,
        height: req.file.height,
        format: req.file.format,
        size: req.file.size
      }
    });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({
      message: 'Failed to upload profile picture',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   DELETE /api/upload/:publicId
// @desc    Delete image by public ID
// @access  Private
router.delete('/:publicId', authenticateToken, async (req, res) => {
  try {
    const { publicId } = req.params;

    if (!publicId) {
      return res.status(400).json({
        message: 'Public ID is required',
        code: 'NO_PUBLIC_ID'
      });
    }

    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result === 'ok') {
      res.json({
        message: 'Image deleted successfully',
        result
      });
    } else {
      res.status(404).json({
        message: 'Image not found or already deleted',
        result
      });
    }
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      message: 'Failed to delete image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/upload/transform
// @desc    Transform existing image
// @access  Private
router.post('/transform', authenticateToken, [
  body('publicId').notEmpty().withMessage('Public ID is required'),
  body('transformations').isObject().withMessage('Transformations must be an object')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { publicId, transformations } = req.body;

    // Generate transformed URL
    const transformedUrl = cloudinary.url(publicId, {
      ...transformations,
      quality: 'auto'
    });

    res.json({
      message: 'Image transformed successfully',
      transformedUrl,
      originalPublicId: publicId,
      transformations
    });
  } catch (error) {
    console.error('Transform image error:', error);
    res.status(500).json({
      message: 'Failed to transform image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/upload/usage
// @desc    Get Cloudinary usage statistics
// @access  Private
router.get('/usage', authenticateToken, async (req, res) => {
  try {
    // Get usage statistics from Cloudinary
    const usage = await cloudinary.api.usage();

    res.json({
      message: 'Usage statistics retrieved successfully',
      usage: {
        plan: usage.plan,
        objects: usage.objects,
        bandwidth: usage.bandwidth,
        storage: usage.storage,
        requests: usage.requests,
        resources: usage.resources,
        derived_resources: usage.derived_resources
      }
    });
  } catch (error) {
    console.error('Get usage error:', error);
    res.status(500).json({
      message: 'Failed to get usage statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

