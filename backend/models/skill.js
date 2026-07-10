const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  emoji: { type: String, trim: true },
  name: { type: String, required: true, trim: true },
  pct: { type: Number, default: 0 },
  image: { type: String, trim: true },
  order: { type: Number, default: 0 }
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

module.exports = mongoose.model('Skill', skillSchema);
