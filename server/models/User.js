const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  // keep passwordHash required, but remove minlength (hash length ≠ password length)
  passwordHash: {
    type: String,
    required: [true, 'Password is required']
  },
  profilePicture: {
    type: String,
    default: null
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

// Virtual for password (store plain temporarily)
userSchema.virtual('password')
  .set(function(password) {
    this._password = password;
  });

// Pre-validate middleware: hash password BEFORE validation runs
userSchema.pre('validate', async function(next) {
  // If a plain password was provided, hash it now so passwordHash exists for validation.
  if (this._password) {
    try {
      const salt = await bcrypt.genSalt(12);
      this.passwordHash = await bcrypt.hash(this._password, salt);
      this._password = undefined; // clear plain password
    } catch (err) {
      return next(err);
    }
  }
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    if (!this.passwordHash) return false;
    return await bcrypt.compare(candidatePassword, this.passwordHash);
  } catch (error) {
    throw error;
  }
};

// Method to get public profile (without sensitive data)
userSchema.methods.getPublicProfile = function() {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    profilePicture: this.profilePicture,
    createdAt: this.createdAt,
    lastLogin: this.lastLogin
  };
};

// Static method to find by email or username
userSchema.statics.findByEmailOrUsername = function(identifier) {
  const query = {
    $or: [
      { email: identifier ? identifier.toLowerCase() : identifier },
      { username: identifier }
    ]
  };
  return this.findOne(query);
};

module.exports = mongoose.model('User', userSchema);
