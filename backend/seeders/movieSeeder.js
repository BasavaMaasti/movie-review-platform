const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const User = require('../models/User');
require('dotenv').config();

const sampleMovies = [
  {
    title: "The Shawshank Redemption",
    genre: ["Drama"],
    releaseYear: 1994,
    director: "Frank Darabont",
    cast: [
      { name: "Tim Robbins", character: "Andy Dufresne" },
      { name: "Morgan Freeman", character: "Ellis Boyd 'Red' Redding" }
    ],
    synopsis: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
    posterUrl: "https://images.unsplash.com/photo-1489599088293-359c9d902ad5?w=300&h=450&fit=crop&auto=format",
    duration: 142,
    featured: true,
    trending: true,
    averageRating: 4.8,
    totalReviews: 10
  },
  {
    title: "The Godfather",
    genre: ["Crime", "Drama"],
    releaseYear: 1972,
    director: "Francis Ford Coppola",
    cast: [
      { name: "Marlon Brando", character: "Vito Corleone" },
      { name: "Al Pacino", character: "Michael Corleone" }
    ],
    synopsis: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
    posterUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=300&h=450&fit=crop&auto=format",
    duration: 175,
    featured: true,
    averageRating: 4.7,
    totalReviews: 8
  },
  {
    title: "The Dark Knight",
    genre: ["Action", "Crime", "Drama"],
    releaseYear: 2008,
    director: "Christopher Nolan",
    cast: [
      { name: "Christian Bale", character: "Bruce Wayne / Batman" },
      { name: "Heath Ledger", character: "Joker" }
    ],
    synopsis: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.",
    posterUrl: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=300&h=450&fit=crop&auto=format",
    duration: 152,
    trending: true,
    averageRating: 4.6,
    totalReviews: 12
  },
  {
    title: "Pulp Fiction",
    genre: ["Crime", "Drama"],
    releaseYear: 1994,
    director: "Quentin Tarantino",
    cast: [
      { name: "John Travolta", character: "Vincent Vega" },
      { name: "Samuel L. Jackson", character: "Jules Winnfield" }
    ],
    synopsis: "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.",
    posterUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=300&h=450&fit=crop&auto=format",
    duration: 154,
    featured: true,
    averageRating: 4.5,
    totalReviews: 6
  },
  {
    title: "Forrest Gump",
    genre: ["Drama", "Romance"],
    releaseYear: 1994,
    director: "Robert Zemeckis",
    cast: [
      { name: "Tom Hanks", character: "Forrest Gump" },
      { name: "Robin Wright", character: "Jenny Curran" }
    ],
    synopsis: "The presidencies of Kennedy and Johnson, the Vietnam War, and other historical events unfold from the perspective of an Alabama man.",
    posterUrl: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=300&h=450&fit=crop&auto=format",
    duration: 142,
    trending: true,
    averageRating: 4.4,
    totalReviews: 9
  }
];

const sampleUsers = [
  {
    username: "admin",
    email: "admin@demo.com",
    password: "admin123",
    isAdmin: true,
    profilePicture: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&auto=format"
  },
  {
    username: "user",
    email: "user@demo.com",
    password: "demo123",
    isAdmin: false,
    profilePicture: "https://images.unsplash.com/photo-1494790108755-2616b332c913?w=150&h=150&fit=crop&auto=format"
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Movie.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    const createdUsers = await User.create(sampleUsers);
    console.log(`Created ${createdUsers.length} users`);

    const createdMovies = await Movie.create(sampleMovies);
    console.log(`Created ${createdMovies.length} movies`);

    console.log('Database seeded successfully!');
    console.log('\nDemo Accounts:');
    console.log('Admin: admin@demo.com / admin123');
    console.log('User: user@demo.com / demo123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
