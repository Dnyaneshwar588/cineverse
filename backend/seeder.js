const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Movie = require('./models/Movie');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const movies = [
    {
        tmdbId: 13054,
        title: "A Wednesday!",
        description: "A retiring police officer reminisces about the most astounding day of his career.",
        poster: "https://image.tmdb.org/t/p/w500/qGZ2AfNXnpBdzkMjOEHyptDu7Yp.jpg",
        genre: ["Drama", "Thriller"],
        releaseDate: new Date('2008-09-05'),
        averageRating: 4.8,
        totalLikes: 100,
        totalDislikes: 2,
        score: (4.8 * 2) + 100 - 2
    },
    {
        tmdbId: 106646,
        title: "The Wolf of Wall Street",
        description: "Based on the true story of Jordan Belfort, from his rise to a wealthy stock-broker living the high life to his fall involving crime, corruption and the federal government.",
        poster: "https://image.tmdb.org/t/p/w500/34m2tygAYBGqA9MXKhRDtzYd4MR.jpg",
        genre: ["Biography", "Comedy", "Crime"],
        releaseDate: new Date('2013-12-25'),
        averageRating: 4.5,
        totalLikes: 250,
        totalDislikes: 10,
        score: (4.5 * 2) + 250 - 10
    },
    {
        tmdbId: 127501,
        title: "Barfi!",
        description: "Three young people learn that love can neither be defined nor contained by society's norms of normal and abnormal.",
        poster: "https://image.tmdb.org/t/p/w500/4JTkEKRuPDnJwgJqjj2g7AVUdXP.jpg",
        genre: ["Comedy", "Drama", "Romance"],
        releaseDate: new Date('2012-09-14'),
        averageRating: 4.7,
        totalLikes: 150,
        totalDislikes: 3,
        score: (4.7 * 2) + 150 - 3
    },
    {
        tmdbId: 1429,
        title: "Attack on Titan",
        description: "After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans.",
        poster: "https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg",
        genre: ["Animation", "Action", "Adventure"],
        releaseDate: new Date('2013-04-07'),
        averageRating: 4.9,
        totalLikes: 500,
        totalDislikes: 5,
        score: (4.9 * 2) + 500 - 5
    },
    {
        tmdbId: 414906,
        title: "The Batman",
        description: "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption.",
        poster: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
        genre: ["Action", "Crime", "Drama"],
        releaseDate: new Date('2022-03-04'),
        averageRating: 4.6,
        totalLikes: 300,
        totalDislikes: 20,
        score: (4.6 * 2) + 300 - 20
    },
    {
        tmdbId: 940721,
        title: "Godzilla Minus One",
        description: "Post war Japan is at its lowest point when a new crisis emerges in the form of a giant monster.",
        poster: "https://image.tmdb.org/t/p/w500/hkxxMIGaiCTmrEArK7J56JTKUlB.jpg",
        genre: ["Action", "Adventure", "Drama"],
        releaseDate: new Date('2023-11-03'),
        averageRating: 4.8,
        totalLikes: 280,
        totalDislikes: 5,
        score: (4.8 * 2) + 280 - 5
    },
    {
        tmdbId: 27205,
        title: "Inception",
        description: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
        poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
        genre: ["Action", "Adventure", "Sci-Fi"],
        releaseDate: new Date('2010-07-16'),
        averageRating: 4.9,
        totalLikes: 400,
        totalDislikes: 12,
        score: (4.9 * 2) + 400 - 12
    },
    {
        tmdbId: 157336,
        title: "Interstellar",
        description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        genre: ["Adventure", "Drama", "Sci-Fi"],
        releaseDate: new Date('2014-11-07'),
        averageRating: 4.8,
        totalLikes: 450,
        totalDislikes: 15,
        score: (4.8 * 2) + 450 - 15
    },
    {
        tmdbId: 496243,
        title: "Parasite",
        description: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
        poster: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
        genre: ["Drama", "Thriller"],
        releaseDate: new Date('2019-05-30'),
        averageRating: 4.7,
        totalLikes: 350,
        totalDislikes: 10,
        score: (4.7 * 2) + 350 - 10
    },
    {
        tmdbId: 155,
        title: "The Dark Knight",
        description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
        poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911BTUgMe1nS1Ca.jpg",
        genre: ["Action", "Crime", "Drama"],
        releaseDate: new Date('2008-07-18'),
        averageRating: 4.9,
        totalLikes: 600,
        totalDislikes: 8,
        score: (4.9 * 2) + 600 - 8
    }
];

const importData = async () => {
    try {
        await Movie.deleteMany();
        await Movie.insertMany(movies);
        console.log('Data Imported successfully');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

importData();
