const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema({
  emoji: { type: String, trim: true },
  date: { type: String, trim: true },
  title: { type: String, required: true, trim: true, default: 'Untitled Post' },
  excerpt: { type: String, trim: true },
  content: { type: String, trim: true },
  published: { type: Boolean, default: true },
  tags: [{ type: String, trim: true }],
  image: { type: String, trim: true },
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

blogPostSchema.pre('validate', function() {
  if (typeof this.title === 'string') {
    this.title = this.title.trim();
  }

  if (!this.title) {
    this.title = 'Untitled Post';
  }
});

blogPostSchema.pre('save', function() {
  if (typeof this.title === 'string') {
    this.title = this.title.trim();
  }

  if (!this.title) {
    this.title = 'Untitled Post';
  }

  this.updatedAt = Date.now();
});

module.exports = mongoose.model('BlogPost', blogPostSchema);
