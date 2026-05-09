const mongoose = require('mongoose');

// Stores user ratings for TMDB movies (no local Movie collection needed)
const ratingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId: { type: Number, required: true },
    movieTitle: { type: String },
    moviePoster: { type: String },
    rating: { type: Number, min: 1, max: 5, required: true },
}, { timestamps: true });

ratingSchema.index({ userId: 1, tmdbId: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
