const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  emoji: { type: String, trim: true },
  title: { type: String, required: true, trim: true },
  slug: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
  excerpt: { type: String, trim: true },
  desc: { type: String, trim: true },
  category: { type: String, trim: true },
  tags: [{ type: String, trim: true }],
  link: { type: String, trim: true },
  repo: { type: String, trim: true },
  image: { type: String, trim: true },
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

projectSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('Project', projectSchema);
