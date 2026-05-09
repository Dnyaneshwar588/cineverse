const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId: { type: Number, required: true },
    content: { type: String, required: true, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
