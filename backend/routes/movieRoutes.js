const express = require('express');
const router = express.Router();
const {
    getMovies, getTrending, getNowPlaying, getTopRated,
    getGenres, getMovieById, getRecommendations
} = require('../controllers/movieController');

router.get('/genres', getGenres);
router.get('/trending', getTrending);
router.get('/now-playing', getNowPlaying);
router.get('/top-rated', getTopRated);
router.get('/', getMovies);
router.get('/:tmdbId/recommendations', getRecommendations);
router.get('/:tmdbId', getMovieById);

module.exports = router;
