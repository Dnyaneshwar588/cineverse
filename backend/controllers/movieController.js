const tmdb = require('../services/tmdbService');
const Rating = require('../models/Rating');

// GET /api/movies?query=&genre=&page=&sortBy=
exports.getMovies = async (req, res) => {
    try {
        const { query, genre, page = 1, sortBy } = req.query;

        if (query) {
            const result = await tmdb.searchMovies(query, page);
            return res.json(result);
        }

        if (genre) {
            const result = await tmdb.discoverByGenre(genre, page);
            return res.json(result);
        }

        if (sortBy === 'top_rated') {
            const result = await tmdb.getTopRated(page);
            return res.json(result);
        }

        const result = await tmdb.getPopular(page);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/trending
exports.getTrending = async (req, res) => {
    try {
        const movies = await tmdb.getTrending();
        res.json(movies);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/now-playing
exports.getNowPlaying = async (req, res) => {
    try {
        const movies = await tmdb.getNowPlaying();
        res.json(movies);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/top-rated
exports.getTopRated = async (req, res) => {
    try {
        const result = await tmdb.getTopRated();
        res.json(result.results);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/genres
exports.getGenres = async (req, res) => {
    try {
        const genres = await tmdb.getGenres();
        res.json(genres);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/:tmdbId
exports.getMovieById = async (req, res) => {
    try {
        const movie = await tmdb.getMovieDetail(req.params.tmdbId);

        // Attach community average rating from our DB
        const ratings = await Rating.find({ tmdbId: Number(req.params.tmdbId) });
        const avgRating = ratings.length
            ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length
            : null;
        movie.communityRating = avgRating ? parseFloat(avgRating.toFixed(1)) : null;
        movie.communityRatingCount = ratings.length;

        res.json(movie);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/:tmdbId/recommendations
exports.getRecommendations = async (req, res) => {
    try {
        const movie = await tmdb.getMovieDetail(req.params.tmdbId);
        res.json({
            similar: movie.similar || [],
            recommended: movie.recommendations || [],
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
