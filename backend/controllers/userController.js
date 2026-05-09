const User = require('../models/User');
const Rating = require('../models/Rating');
const Review = require('../models/Review');
const tmdb = require('../services/tmdbService');

// POST /api/users/rating/:tmdbId
exports.rateMovie = async (req, res) => {
    try {
        const tmdbId = Number(req.params.tmdbId);
        const { rating, movieTitle, moviePoster } = req.body;

        const existing = await Rating.findOne({ userId: req.user._id, tmdbId });
        if (existing) {
            existing.rating = rating;
            await existing.save();
        } else {
            await Rating.create({ userId: req.user._id, tmdbId, rating, movieTitle, moviePoster });
        }

        const all = await Rating.find({ tmdbId });
        const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
        res.json({ communityRating: parseFloat(avg.toFixed(1)), communityRatingCount: all.length });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/users/rating/:tmdbId
exports.getUserRating = async (req, res) => {
    try {
        const tmdbId = Number(req.params.tmdbId);
        const r = await Rating.findOne({ userId: req.user._id, tmdbId });
        res.json({ rating: r ? r.rating : null });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/users/review/:tmdbId
exports.addReview = async (req, res) => {
    try {
        const tmdbId = Number(req.params.tmdbId);
        const { content } = req.body;
        const review = await Review.create({ userId: req.user._id, tmdbId, content });
        const populated = await Review.findById(review._id).populate('userId', 'username avatar');
        res.json(populated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/users/review/:tmdbId
exports.getReviews = async (req, res) => {
    try {
        const tmdbId = Number(req.params.tmdbId);
        const reviews = await Review.find({ tmdbId }).populate('userId', 'username avatar').sort({ createdAt: -1 });
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/users/wishlist/:tmdbId
exports.toggleWishlist = async (req, res) => {
    try {
        const tmdbId = Number(req.params.tmdbId);
        const user = await User.findById(req.user._id);
        const idx = user.wishlist.indexOf(tmdbId);
        if (idx === -1) {
            user.wishlist.push(tmdbId);
        } else {
            user.wishlist.splice(idx, 1);
        }
        await user.save();
        res.json({ wishlist: user.wishlist, added: idx === -1 });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/users/wishlist
exports.getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        // Fetch each from TMDB
        const movies = await Promise.all(
            user.wishlist.map(id => tmdb.getMovieDetail(id).catch(() => null))
        );
        res.json(movies.filter(Boolean));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/users/viewed/:tmdbId
exports.markViewed = async (req, res) => {
    try {
        const tmdbId = Number(req.params.tmdbId);
        const { title, poster, genre } = req.body;
        const user = await User.findById(req.user._id);

        // Remove if already exists, then push to front
        user.recentlyViewed = user.recentlyViewed.filter(v => v.tmdbId !== tmdbId);
        user.recentlyViewed.unshift({ tmdbId, title, poster, genre, viewedAt: new Date() });
        // Keep only last 20
        user.recentlyViewed = user.recentlyViewed.slice(0, 20);
        await user.save();
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/users/recommendations
exports.getPersonalRecommendations = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        // Build genre frequency from recently viewed
        const genreFreq = {};
        (user.recentlyViewed || []).forEach(v => {
            (v.genre || []).forEach(g => {
                genreFreq[g] = (genreFreq[g] || 0) + 1;
            });
        });

        const topGenre = Object.entries(genreFreq).sort((a, b) => b[1] - a[1])[0];

        // Genre map to TMDB IDs
        const GENRE_ID_MAP = {
            'Action': 28, 'Adventure': 12, 'Animation': 16, 'Comedy': 35,
            'Crime': 80, 'Drama': 18, 'Fantasy': 14, 'Horror': 27,
            'Mystery': 9648, 'Romance': 10749, 'Sci-Fi': 878, 'Thriller': 53,
            'War': 10752, 'Western': 37,
        };

        let genreBased = [];
        if (topGenre) {
            const genreId = GENRE_ID_MAP[topGenre[0]];
            if (genreId) {
                const result = await tmdb.discoverByGenre(genreId);
                genreBased = result.results.slice(0, 10);
            }
        }

        // Top rated
        const topRated = await tmdb.getTopRated();

        res.json({
            genreBased,
            topRated: topRated.results.slice(0, 10),
            recentlyViewed: user.recentlyViewed.slice(0, 10),
            topGenre: topGenre ? topGenre[0] : null,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
