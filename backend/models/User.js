const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    avatar: { type: String, default: '' },
    wishlist: [{ type: Number }], // tmdbIds
    recentlyViewed: [{
        tmdbId: { type: Number },
        title: { type: String },
        poster: { type: String },
        genre: [{ type: String }],
        viewedAt: { type: Date, default: Date.now }
    }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
