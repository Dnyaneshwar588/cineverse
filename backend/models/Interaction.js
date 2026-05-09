const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    movieId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: true
    },
    type: {
        type: String,
        enum: ['like', 'dislike'],
        required: true
    }
}, { timestamps: true });

// Ensure a user can only like/dislike a movie once
interactionSchema.index({ userId: 1, movieId: 1 }, { unique: true });

module.exports = mongoose.model('Interaction', interactionSchema);
