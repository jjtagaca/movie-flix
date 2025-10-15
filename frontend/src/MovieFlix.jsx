import { useState, useEffect } from 'react';
import { Film, Star, Calendar, X, Search } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

export default function MovieFlix() {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMovies();
  }, []);
  
  const fetchMovies = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/movies`);
      if (!response.ok) throw new Error('Failed to fetch movies');
      const data = await response.json();
      setMovies(data);
    } catch (err) {
      console.error('Error fetching movies:', err);
      setError('Failed to load movies. Make sure the backend server is running on port 5000.');
      setMovies([]);
    }
    setLoading(false);
  };

  const searchMovies = async (query) => {
    if (!query.trim()) {
      fetchMovies();
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/movies/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setMovies(data);
    } catch (err) {
      console.error('Error searching movies:', err);
      setError('Search failed. Please try again.');
    }
    setLoading(false);
  };  

  const handleSearchClick = () => {
    searchMovies(searchTerm);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchMovies(searchTerm);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <header className="bg-black bg-opacity-50 backdrop-blur-md sticky top-0 z-10 border-b border-purple-500">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Film className="w-8 h-8 text-purple-500" />
              <h1 className="text-3xl font-bold text-white">MovieFlix</h1>
            </div>
          </div>
          
          <div className="w-full max-w-2xl relative">
            <input
              type="text"
              placeholder="Search for movies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full px-4 py-3 pr-12 rounded-lg bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={handleSearchClick}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-purple-600 hover:bg-purple-700 p-2 rounded-lg transition-colors"
            >
              <Search className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-4 mb-6">
            <p className="text-red-200 text-sm">
              <strong>Error:</strong> {error}
            </p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onClick={() => setSelectedMovie(movie)}
              />
            ))}
          </div>
        )}

        {!loading && movies.length === 0 && !error && (
          <div className="text-center py-16">
            <Film className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No movies found</p>
          </div>
        )}
      </main>

      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      )}
    </div>
  );
}

function MovieCard({ movie, onClick }) {
  const posterUrl = movie.poster_path || movie.poster_url;

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer transform transition-all duration-300 hover:scale-105"
    >
      <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-purple-500/50">
        <div className="relative aspect-[2/3] bg-gray-700">
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="w-full h-full flex items-center justify-center" style={{ display: posterUrl ? 'none' : 'flex' }}>
            <Film className="w-16 h-16 text-gray-600" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        
        <div className="p-3">
          <h3 className="text-white font-semibold text-sm line-clamp-2 mb-2">
            {movie.title}
          </h3>
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-1 text-yellow-400">
              <Star className="w-4 h-4 fill-current" />
              <span>{movie.vote_average || movie.rating ? (movie.vote_average || movie.rating).toFixed(1) : 'N/A'}</span>
            </div>
            <span className="text-gray-400">
              {movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function MovieModal({ movie, onClose }) {
  const backdropUrl = movie.backdrop_path || movie.backdrop_url;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          {backdropUrl ? (
            <div className="relative h-64 md:h-96">
              <img
                src={backdropUrl}
                alt={movie.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div className="h-full w-full flex items-center justify-center bg-gray-800" style={{ display: 'none' }}>
                <Film className="w-24 h-24 text-gray-600" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
            </div>
          ) : (
            <div className="h-64 bg-gray-800 flex items-center justify-center">
              <Film className="w-24 h-24 text-gray-600" />
            </div>
          )}
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-all"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="p-6">
          <h2 className="text-3xl font-bold text-white mb-4">{movie.title}</h2>
          
          <div className="flex items-center space-x-6 mb-6 text-sm flex-wrap">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-400 fill-current" />
              <span className="text-white font-semibold">
                {movie.vote_average || movie.rating ? (movie.vote_average || movie.rating).toFixed(1) : 'N/A'}/10
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-purple-400" />
              <span className="text-gray-300">
                {movie.release_date ? new Date(movie.release_date).toLocaleDateString() : 'Release date unknown'}
              </span>
            </div>

            {movie.genre && (
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-purple-600 rounded-full text-white text-xs">
                  {movie.genre}
                </span>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Overview</h3>
            <p className="text-gray-300 leading-relaxed">
              {movie.overview || movie.description || 'No overview available.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}