import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  avatar: { type: String, default: '' },
  title: { type: String, default: '' },
  location: { type: String, default: '' },
  linkedinUrl: { type: String, default: '' },
  githubUrl: { type: String, default: '' },
  skills: [{ type: String }],
  targetRoles: [{ type: String }],
  profileStrength: { type: Number, default: 0 },
  totalResumes: { type: Number, default: 0 },
  avgAtsScore: { type: Number, default: 0 },
  isEmailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date },
  preferences: {
    emailNotifications: { type: Boolean, default: true },
    theme: { type: String, default: 'dark' }
  }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
