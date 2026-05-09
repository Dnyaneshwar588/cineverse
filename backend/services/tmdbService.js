const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 600 }); // 10-minute cache

const TMDB_BASE = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

const tmdb = axios.create({
    baseURL: TMDB_BASE,
    params: { api_key: API_KEY },
});

const get = async (url, params = {}) => {
    const cacheKey = url + JSON.stringify(params);
    const cached = cache.get(cacheKey);
    if (cached) return cached;
    const { data } = await tmdb.get(url, { params });
    cache.set(cacheKey, data);
    return data;
};

// Genre map
const GENRE_MAP = {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
    80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
    14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
    9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
    53: 'Thriller', 10752: 'War', 37: 'Western', 16: 'Animation'
};

const mapGenreIds = (ids = []) => ids.map(id => GENRE_MAP[id] || 'Other').filter(Boolean);

const formatMovie = (m) => ({
    tmdbId: m.id,
    title: m.title || m.name,
    description: m.overview,
    poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
    backdrop: m.backdrop_path ? `https://image.tmdb.org/t/p/original${m.backdrop_path}` : null,
    genre: mapGenreIds(m.genre_ids || (m.genres ? m.genres.map(g => g.id) : [])),
    releaseDate: m.release_date || m.first_air_date,
    tmdbRating: m.vote_average || 0,
    voteCount: m.vote_count || 0,
    popularity: m.popularity || 0,
});

exports.getTrending = async () => {
    const data = await get('/trending/movie/week');
    return (data.results || []).map(formatMovie);
};

exports.getPopular = async (page = 1) => {
    const data = await get('/movie/popular', { page });
    return { results: (data.results || []).map(formatMovie), totalPages: data.total_pages };
};

exports.getTopRated = async (page = 1) => {
    const data = await get('/movie/top_rated', { page });
    return { results: (data.results || []).map(formatMovie), totalPages: data.total_pages };
};

exports.getNowPlaying = async () => {
    const data = await get('/movie/now_playing');
    return (data.results || []).map(formatMovie);
};

exports.searchMovies = async (query, page = 1) => {
    const data = await get('/search/movie', { query, page });
    return { results: (data.results || []).map(formatMovie), totalPages: data.total_pages };
};

exports.getMovieDetail = async (tmdbId) => {
    const data = await get(`/movie/${tmdbId}`, { append_to_response: 'videos,credits,similar,recommendations' });
    const formatted = formatMovie(data);

    // Get trailer
    const videos = data.videos?.results || [];
    const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube')
        || videos.find(v => v.site === 'YouTube');
    formatted.trailerKey = trailer ? trailer.key : null;

    // Similar movies
    formatted.similar = (data.similar?.results || []).slice(0, 10).map(formatMovie);
    formatted.recommendations = (data.recommendations?.results || []).slice(0, 10).map(formatMovie);

    // Cast
    formatted.cast = (data.credits?.cast || []).slice(0, 10).map(c => ({
        name: c.name,
        character: c.character,
        photo: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null,
    }));

    // Runtime
    formatted.runtime = data.runtime || 0;
    formatted.tagline = data.tagline || '';
    formatted.genre = (data.genres || []).map(g => g.name);

    return formatted;
};

exports.discoverByGenre = async (genreId, page = 1) => {
    const data = await get('/discover/movie', { with_genres: genreId, sort_by: 'popularity.desc', page });
    return { results: (data.results || []).map(formatMovie), totalPages: data.total_pages };
};

exports.getGenres = async () => {
    const data = await get('/genre/movie/list');
    return data.genres || [];
};
