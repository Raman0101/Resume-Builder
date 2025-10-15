const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        message: 'Access token required',
        code: 'NO_TOKEN'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ 
        message: 'Invalid token - user not found',
        code: 'INVALID_TOKEN'
      });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      message: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
};

// Middleware to check if user is the owner of a resource
const checkOwnership = (Model, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[paramName];
      const userId = req.user._id;

      const resource = await Model.findOne({ 
        _id: resourceId, 
        userId: userId 
      });

      if (!resource) {
        return res.status(403).json({ 
          message: 'Access denied - resource not found or not owned by user',
          code: 'ACCESS_DENIED'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      res.status(500).json({ 
        message: 'Error checking resource ownership',
        code: 'OWNERSHIP_ERROR'
      });
    }
  };
};

// Middleware to check if user owns portfolio by username
const checkPortfolioOwnership = async (req, res, next) => {
  try {
    const username = req.params.username;
    const userId = req.user._id;

    const portfolio = await require('../models/Portfolio').findOne({ 
      username: username.toLowerCase(),
      userId: userId 
    });

    if (!portfolio) {
      return res.status(403).json({ 
        message: 'Access denied - portfolio not found or not owned by user',
        code: 'ACCESS_DENIED'
      });
    }

    req.portfolio = portfolio;
    next();
  } catch (error) {
    console.error('Portfolio ownership check error:', error);
    res.status(500).json({ 
      message: 'Error checking portfolio ownership',
      code: 'OWNERSHIP_ERROR'
    });
  }
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-passwordHash');
      if (user) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Ignore auth errors for optional auth
    next();
  }
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { 
      expiresIn: '7d',
      issuer: 'resume-portfolio-builder',
      audience: 'resume-portfolio-builder-users'
    }
  );
};

// Generate refresh token
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_SECRET,
    { 
      expiresIn: '30d',
      issuer: 'resume-portfolio-builder',
      audience: 'resume-portfolio-builder-users'
    }
  );
};

module.exports = {
  authenticateToken,
  checkOwnership,
  checkPortfolioOwnership,
  optionalAuth,
  generateToken,
  generateRefreshToken
};

