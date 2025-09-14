import React from 'react';
import { Link } from 'react-router-dom';
import { useFeaturedMovies, useTrendingMovies } from '../hooks/useMovies';
import MovieList from '../components/movies/MovieList';
import { FiTrendingUp, FiStar, FiArrowRight } from 'react-icons/fi';

const Home = () => {
  const { data: featuredMovies, isLoading: featuredLoading, error: featuredError } = useFeaturedMovies();
  const { data: trendingMovies, isLoading: trendingLoading, error: trendingError } = useTrendingMovies();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover Amazing Movies
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-primary-100">
              Read reviews, share your thoughts, and find your next favorite film 
              in our growing community of movie enthusiasts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/movies"
                 className="btn bg-white text-primary-600 font-semibold px-8 py-3 text-lg shadow hover:bg-primary-600 hover:text-white transition"
              >
                Browse Movies
              </Link>
              <Link
                to="/register"
                className="btn bg-white text-primary-600 font-semibold px-8 py-3 text-lg shadow hover:bg-primary-600 hover:text-white transition"
              >
                Join Our Community
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured Movies Section */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <FiStar className="w-6 h-6 text-primary-600" />
              <h2 className="text-3xl font-bold text-gray-900">Featured Movies</h2>
            </div>
            <Link
              to="/movies?featured=true"
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium group"
            >
              <span>View all</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <MovieList
            movies={featuredMovies}
            loading={featuredLoading}
            error={featuredError}
            emptyMessage="No featured movies available at the moment."
            className="mb-8"
          />
        </section>

        {/* Trending Movies Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <FiTrendingUp className="w-6 h-6 text-primary-600" />
              <h2 className="text-3xl font-bold text-gray-900">Trending Now</h2>
            </div>
            <Link
              to="/movies?trending=true"
              className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium group"
            >
              <span>View all</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <MovieList
            movies={trendingMovies}
            loading={trendingLoading}
            error={trendingError}
            emptyMessage="No trending movies available at the moment."
          />
        </section>

        {/* Stats Section */}
        <section className="mt-20 bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-200">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Join Our Growing Community</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Connect with fellow movie lovers, share your reviews, and discover your next favorite film.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">10K+</div>
              <div className="text-gray-600">Movies Reviewed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">5K+</div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600 mb-2">50K+</div>
              <div className="text-gray-600">Reviews Written</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
