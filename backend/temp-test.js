const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/portfolio_cms');
const s = new mongoose.Schema({ title: String });
s.pre('save', function(next) { console.log('next type', typeof next); next(); });
const M = mongoose.model('X', s);
(async () => {
  try {
    const m = new M({ title: 'x' });
    await m.save();
    console.log('ok');
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.disconnect();
  }
})();
