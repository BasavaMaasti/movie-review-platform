# Movie Review Platform

A full-stack MERN (MongoDB, Express, React, Node.js) application for movie reviews and ratings. Users can browse movies, write reviews, rate films, and manage their watchlists.

## 🚀 Live Demo

- **Frontend**: (https://movie-review-platform-gold.vercel.app/)
- **Backend API**: https://movie-review-platform-tbtw.onrender.com

## ✨ Features

### Frontend (React)
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Movie Browsing**: Search, filter by genre/year/rating, pagination
- **Movie Details**: Individual movie pages with cast, trailers, and reviews
- **User Authentication**: Registration, login, and profile management
- **Review System**: Star ratings (1-5) and text reviews
- **Watchlist**: Save movies to watch later
- **Real-time Updates**: Optimistic updates and error handling

### Backend (Node.js/Express)
- **RESTful API**: Well-structured endpoints with proper HTTP methods
- **Authentication**: JWT-based auth with secure password hashing
- **Data Validation**: Input validation and sanitization
- **Error Handling**: Comprehensive error handling and logging
- **Rate Limiting**: API rate limiting for security
- **CORS**: Configured for cross-origin requests
- **MongoDB**: Database with optimized queries and indexing

### Database (MongoDB)
- **Movies**: Title, genre, year, director, cast, synopsis, ratings
- **Users**: Authentication, profiles, preferences
- **Reviews**: User ratings and text reviews with timestamps
- **Watchlist**: User's saved movies

## 🛠️ Tech Stack

### Frontend
- React 18 with Hooks
- React Router DOM for navigation
- React Query for data fetching
- React Hook Form for form handling
- Tailwind CSS for styling
- Axios for API calls
- React Hot Toast for notifications

### Backend
- Node.js & Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- bcryptjs for password hashing
- Express Validator for input validation
- Helmet for security headers
- Morgan for logging
- CORS for cross-origin requests

### Development Tools
- ESLint & Prettier for code formatting
- Nodemon for development
- Git for version control

## 🚀 Deployment

### Vercel (Frontend)
- Automatic deployments from Git
- Environment variables configuration
- Custom domains supported

### Render(Backend)
- Automatic deployments from Git
- Built-in MongoDB support
- Environment variables management

## 📋 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- Git

### Backend Setup

1. Clone the repository:
2. git clone https://github.com/yourusername/movie-review-platform.git
cd movie-review-platform/backend
3.Install dependencies:
4. Create `.env` file:
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/movie-review-platform
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
FRONTEND_URL=https://your-vercel-app.vercel.app


## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Movies
- `GET /api/movies` - Get all movies (with pagination/filtering)
- `GET /api/movies/featured` - Get featured movies
- `GET /api/movies/trending` - Get trending movies
- `GET /api/movies/:id` - Get single movie
- `POST /api/movies` - Create movie (admin only)
- `PUT /api/movies/:id` - Update movie (admin only)
- `DELETE /api/movies/:id` - Delete movie (admin only)

### Reviews
- `GET /api/reviews/movies/:movieId` - Get movie reviews
- `POST /api/reviews/movies/:movieId` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review
- `POST /api/reviews/:id/helpful` - Mark review helpful

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update profile
- `GET /api/users/:id/reviews` - Get user reviews
- `GET /api/users/:id/watchlist` - Get user watchlist
- `POST /api/users/:id/watchlist` - Add to watchlist
- `DELETE /api/users/:id/watchlist/:movieId` - Remove from watchlist

## 📱 Features in Detail

### Movie Management
- Browse movies with advanced filtering
- Search by title, director, or cast
- Sort by rating, year, or alphabetically
- Pagination for large datasets

### Review System
- 5-star rating system
- Text reviews with character limits
- Edit and delete own reviews
- Mark reviews as helpful
- Average rating calculation

### User Features
- Secure authentication
- Profile customization
- Personal watchlist
- Review history
- Responsive design

### Admin Features
- Add/edit/delete movies
- Manage user reviews
- Admin dashboard (future enhancement)

## 🔐 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS configuration
- Helmet security headers
- Environment variable protection

## 🚀 Deployment Guide

### Backend (Render)

1. Create Render account and new project
2. Connect GitHub repository
3. Set environment variables in Railway dashboard
4. Deploy automatically on git push

### Frontend (Vercel)

1. Create Vercel account
2. Import project from GitHub
3. Set environment variables
4. Deploy automatically on git push

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Movie data structure inspired by TMDB
- UI components built with Tailwind CSS
- Icons from React Icons (Feather Icons)
- Authentication patterns from JWT best practices

## 📞 Support

For support, email basavamaasti.com or create an issue in the repository.

---

**Built with ❤️ using MERN Stack**

