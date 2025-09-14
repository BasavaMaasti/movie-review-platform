import React from 'react';
import { Link } from 'react-router-dom';
import { FiFilm, FiGithub, FiTwitter, FiFacebook } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <FiFilm className="h-8 w-8 text-primary-500" />
              <span className="text-xl font-bold">MovieReview</span>
            </Link>
            <p className="text-gray-400 max-w-md">
              Your ultimate destination for movie reviews, ratings, and recommendations. 
              Discover great films and share your thoughts with fellow movie enthusiasts.
            </p>
            <div className="flex space-x-4 mt-6">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FiGithub className="h-6 w-6" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FiTwitter className="h-6 w-6" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <FiFacebook className="h-6 w-6" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/movies" className="text-gray-400 hover:text-white transition-colors">
                  All Movies
                </Link>
              </li>
              <li>
                <Link to="/movies?featured=true" className="text-gray-400 hover:text-white transition-colors">
                  Featured
                </Link>
              </li>
              <li>
                <Link to="/movies?trending=true" className="text-gray-400 hover:text-white transition-colors">
                  Trending
                </Link>
              </li>
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Genres</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/movies?genre=Action" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Action
                </Link>
              </li>
              <li>
                <Link 
                  to="/movies?genre=Comedy" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Comedy
                </Link>
              </li>
              <li>
                <Link 
                  to="/movies?genre=Drama" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Drama
                </Link>
              </li>
              <li>
                <Link 
                  to="/movies?genre=Sci-Fi" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Sci-Fi
                </Link>
              </li>
              <li>
                <Link 
                  to="/movies?genre=Horror" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Horror
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} MovieReview. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
