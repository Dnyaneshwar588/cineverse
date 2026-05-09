const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    rateMovie, getUserRating,
    addReview, getReviews,
    toggleWishlist, getWishlist,
    markViewed, getPersonalRecommendations,
} = require('../controllers/userController');

router.post('/rating/:tmdbId', protect, rateMovie);
router.get('/rating/:tmdbId', protect, getUserRating);
router.post('/review/:tmdbId', protect, addReview);
router.get('/review/:tmdbId', getReviews);
router.post('/wishlist/:tmdbId', protect, toggleWishlist);
router.get('/wishlist', protect, getWishlist);
router.post('/viewed/:tmdbId', protect, markViewed);
router.get('/recommendations', protect, getPersonalRecommendations);

module.exports = router;
