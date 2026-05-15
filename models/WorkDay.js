const mongoose = require('mongoose');

const WorkDaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true, index: true },
    sergey: { type: Boolean, default: false },
    nikita: { type: Boolean, default: false },
    anton: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WorkDay', WorkDaySchema);
