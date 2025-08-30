import React, { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import axios from 'axios'
// Using a simple X character as a fallback since we can't use lucide-react
const X = ({ size = 24 }) => (
  <span style={{
    display: 'inline-block',
    width: size,
    height: size,
    fontSize: size * 0.8,
    textAlign: 'center',
    lineHeight: 1,
    cursor: 'pointer'
  }}>×</span>
)

function App() {

  const [movies, setMovies] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [movieDetails, setMovieDetails] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [streamingProviders, setStreamingProviders] = useState(null)

  const fetchMovies = (page = 1) => {
    setLoading(true)
    axios.get(`https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=04c35731a5ee918f014970082a0088b1&page=${page}`)
      .then((res) => {
        setMovies(res.data.results)
        setTotalPages(res.data.total_pages > 10 ? 10 : res.data.total_pages)
      })
      .catch(() => {
        console.log("error fetching movies")
      })
      .finally(() => setLoading(false))
  }

  // Debounce function to limit API calls
  const debounce = (func, delay) => {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  const searchMovies = async (query) => {
    if (!query.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    setSearchLoading(true);
    setIsSearching(true);

    try {
      const response = await axios.get(
        `https://api.themoviedb.org/3/search/movie?api_key=04c35731a5ee918f014970082a0088b1&query=${encodeURIComponent(query)}&page=1`
      );
      setSearchResults(response.data.results);
    } catch (error) {
      console.error('Error searching movies:', error);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Create debounced search function
  const debouncedSearch = React.useMemo(
    () => debounce(searchMovies, 500),
    []
  );

  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    debouncedSearch(query);
  };

  // Handle form submission
  const handleSearch = (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) {
      setIsSearching(false);
      fetchMovies(1);
      return;
    }
    searchMovies(searchQuery);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  useEffect(() => {
    fetchMovies(currentPage);
  }, [currentPage]);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const fetchMovieDetails = async (movieId) => {
    setLoading(true)
    try {
      const [detailsResponse, providersResponse] = await Promise.all([
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}?api_key=04c35731a5ee918f014970082a0088b1&append_to_response=credits,videos`),
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}/watch/providers?api_key=04c35731a5ee918f014970082a0088b1`)
      ])

      setMovieDetails(detailsResponse.data)
      setStreamingProviders(providersResponse.data.results.US || null)
      setSelectedMovie(movieId)
    } catch (error) {
      console.error('Error fetching movie details:', error)
    } finally {
      setLoading(false)
    }
  }

  const closeModal = () => {
    setSelectedMovie(null)
    setMovieDetails(null)
    setStreamingProviders(null)
  }

  const resetSearch = () => {
    setSearchQuery('')
    setIsSearching(false)
    fetchMovies(1)
  }

  const movieGenres = [
    { id: 28, name: 'Action' },
    { id: 12, name: 'Adventure' },
    { id: 16, name: 'Animation' },
    { id: 35, name: 'Comedy' },
    { id: 80, name: 'Crime' },
    { id: 18, name: 'Drama' },
    { id: 27, name: 'Horror' },
    { id: 10749, name: 'Romance' },
    { id: 53, name: 'Thriller' },
    { id: 878, name: 'Sci-Fi' },
  ]

  const [selectedGenre, setSelectedGenre] = useState(null)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const fetchMoviesByGenre = (genreId) => {
    setSelectedGenre(genreId)
    setCurrentPage(1)
    setLoading(true)
    const url = genreId
      ? `https://api.themoviedb.org/3/discover/movie?api_key=04c35731a5ee918f014970082a0088b1&with_genres=${genreId}&page=1`
      : `https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=04c35731a5ee918f014970082a0088b1&page=1`

    axios.get(url)
      .then((res) => {
        setMovies(res.data.results)
        setTotalPages(res.data.total_pages > 10 ? 10 : res.data.total_pages)
      })
      .catch(() => {
        console.log("error fetching movies by genre")
      })
      .finally(() => setLoading(false))
  }

  return (
    <div className='min-h-screen bg-[#0f0f0f] flex flex-col'>
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/95 shadow-xl py-2' : 'bg-black py-3'}`}>
        <div className='container mx-auto px-4'>
          <div className='flex items-center justify-between w-full'>
            {/* Logo */}
            <div className='flex items-center'>
              <h1
                onClick={() => {
                  resetSearch()
                  fetchMoviesByGenre(null)
                  setSelectedGenre(null)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className='text-2xl md:text-3xl font-bold bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent cursor-pointer whitespace-nowrap mr-4'
              >
                MovieFlix
              </h1>
              {!isScrolled && (
                <div className='hidden md:flex items-center space-x-1 text-sm text-gray-300 ml-4'>
                  <span className='px-3 py-1 hover:bg-gray-800 rounded-full cursor-pointer transition-colors'>Movies</span>
                  <span className='px-3 py-1 hover:bg-gray-800 rounded-full cursor-pointer transition-colors'>TV Shows</span>
                  <span className='px-3 py-1 hover:bg-gray-800 rounded-full cursor-pointer transition-colors'>My List</span>
                </div>
              )}
            </div>

            {/* Search Bar */}
            <div className={`transition-all duration-300 ${isScrolled ? 'w-10/12 md:w-1/2' : 'w-full md:w-2/5'}`}>
              <form onSubmit={handleSearch} className='relative w-full'>
                <div className='relative'>
                  <input
                    type='text'
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onKeyDown={handleKeyDown}
                    placeholder={isScrolled ? 'Search...' : 'Search for movies, TV shows...'}
                    className={`w-full py-2 pl-10 pr-4 rounded-full bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200 text-sm md:text-base ${isScrolled ? 'pl-10 pr-8' : ''}`}
                  />
                  <button
                    type='submit'
                    className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors'
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                  {searchQuery && (
                    <button
                      type='button'
                      onClick={resetSearch}
                      className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors'
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* User Menu - Right side */}
            <div className='flex items-center space-x-4'>
              <button className='hidden md:block text-gray-300 hover:text-white transition-colors'>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <div className='w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-semibold cursor-pointer'>
                U
              </div>
            </div>
          </div>

          {/* Categories Navigation */}
          <div className='mt-3 w-full overflow-x-auto hide-scrollbar'>
            <div className='flex justify-center space-x-1 pb-2 px-4 max-w-7xl mx-auto'>
              <button
                onClick={() => fetchMoviesByGenre(null)}
                className={`px-3 py-1.5 text-sm whitespace-nowrap rounded-full transition-colors ${!selectedGenre ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                All
              </button>
              {movieGenres.map((genre) => (
                <button
                  key={genre.id}
                  onClick={() => fetchMoviesByGenre(genre.id)}
                  className={`px-3 py-1.5 text-sm whitespace-nowrap rounded-full transition-colors ${selectedGenre === genre.id ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search Results Header */}
        {isSearching && searchQuery && (
          <div className='bg-gradient-to-r from-red-900/30 to-transparent py-2 px-4 text-sm text-center'>
            Showing results for: <span className='font-semibold text-red-400'>{searchQuery}</span>
            <button
              onClick={resetSearch}
              className='ml-4 text-gray-300 hover:text-white text-xs bg-black/50 px-2 py-1 rounded'
            >
              Clear Search
            </button>
          </div>
        )}
      </header>

      <main className='flex-1 p-3 sm:p-4 md:p-6 overflow-hidden mt-16 md:mt-24'>
        <div className='max-w-7xl mx-auto'>
          {searchLoading ? (
            <div className='flex justify-center items-center h-64'>
              <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500'></div>
            </div>
          ) : isSearching && searchResults.length === 0 ? (
            <div className='text-center py-16 text-gray-400'>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className='text-xl font-medium text-white mb-1'>No results found</h3>
              <p className='text-gray-500'>We couldn't find any movies matching "{searchQuery}"</p>
              <button
                onClick={resetSearch}
                className='mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium transition-colors inline-flex items-center'
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Back to Popular Movies
              </button>
            </div>
          ) : (
            <div className='grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-6'>
              {(isSearching ? searchResults : movies).map((movie) => (
                <div
                  key={movie.id}
                  onClick={() => fetchMovieDetails(movie.id)}
                  className='group relative overflow-hidden rounded-xl bg-[#1a1a1a] transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer'
                >
                  <div className='relative pt-[150%]'>
                    <img
                      src={movie.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : 'https://via.placeholder.com/500x750?text=No+Poster'
                      }
                      alt={movie.title}
                      className='absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-30'
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4'>
                      <h3 className='text-white text-lg font-bold mb-2 line-clamp-2'>{movie.title}</h3>
                      <div className='flex items-center justify-between text-sm text-gray-300 mb-3'>
                        <span>{new Date(movie.release_date).getFullYear()}</span>
                        <span className='flex items-center'>
                          ⭐ {movie.vote_average.toFixed(1)}
                        </span>
                      </div>
                      <p className='text-gray-400 text-xs line-clamp-3 mb-4'>{movie.overview || 'No overview available'}</p>
                      <button className='w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium transition-colors'>
                        View Details
                      </button>
                    </div>
                  </div>
                  <div className='p-3 sm:p-4 group-hover:hidden'>
                    <h3 className='text-white font-medium text-xs sm:text-sm line-clamp-1'>{movie.title}</h3>
                    <div className='flex justify-between items-center mt-1'>
                      <span className='text-gray-400 text-[10px] sm:text-xs'>{new Date(movie.release_date).getFullYear()}</span>
                      <span className='text-yellow-400 text-[10px] sm:text-xs flex items-center'>
                        <span className='hidden xs:inline'>⭐</span> {movie.vote_average.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Pagination */}
      <div className="flex flex-wrap justify-center items-center gap-2 my-4 sm:my-6 px-2">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 sm:px-4 py-1 sm:py-2 text-sm sm:text-base border rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition-colors"
          aria-label="Previous page"
        >
          Prev
        </button>

        {currentPage > 3 && totalPages > 5 && (
          <button
            onClick={() => handlePageChange(1)}
            className={`px-2 sm:px-3 py-1 text-sm sm:text-base border rounded-lg ${currentPage === 1 ? 'bg-red-500 text-white' : 'bg-white'}`}
          >
            1
          </button>
        )}

        {currentPage > 4 && totalPages > 6 && (
          <span className="px-1">...</span>
        )}

        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          // Show pages around current page
          let pageNum = currentPage <= 3 ? i + 1 :
            currentPage >= totalPages - 2 ? totalPages - 4 + i :
              currentPage - 2 + i;

          if (pageNum > 0 && pageNum <= totalPages) {
            return (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-sm sm:text-base border rounded-lg ${currentPage === pageNum ? 'bg-red-500 text-white' : 'bg-white hover:bg-gray-100'}`}
                aria-current={currentPage === pageNum ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          }
          return null;
        })}

        {currentPage < totalPages - 3 && totalPages > 6 && (
          <span className="px-1">...</span>
        )}

        {currentPage < totalPages - 2 && totalPages > 5 && (
          <button
            onClick={() => handlePageChange(totalPages)}
            className={`px-2 sm:px-3 py-1 text-sm sm:text-base border rounded-lg ${currentPage === totalPages ? 'bg-red-500 text-white' : 'bg-white'}`}
          >
            {totalPages}
          </button>
        )}

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 sm:px-4 py-1 sm:py-2 text-sm sm:text-base border rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition-colors"
          aria-label="Next page"
        >
          Next
        </button>
      </div>
    </div>
  )

  {
    selectedMovie && (
      <div className='fixed inset-0 z-50 overflow-y-auto'>
        <div
          className='fixed inset-0 bg-black/90 transition-opacity z-40'
          onClick={closeModal}
        />

        <div className='relative min-h-screen flex items-start justify-center p-2 sm:p-4 md:p-8 overflow-y-auto z-50'>
          <button
            onClick={closeModal}
            className='fixed top-4 right-4 z-[60] p-2 text-white hover:text-red-400 transition-colors bg-black/70 hover:bg-black/90 rounded-full backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-white/50'
            aria-label='Close modal'
          >
            <X size={24} className="w-6 h-6 sm:w-8 sm:h-8" />
          </button>

          {loading ? (
            <div className='flex justify-center items-center min-h-[50vh]'>
              <div className='text-white text-2xl animate-pulse'>Loading...</div>
            </div>
          ) : movieDetails ? (
            <div
              className='relative w-full max-w-6xl mx-auto bg-gray-900/90 backdrop-blur-lg rounded-xl overflow-hidden text-white border border-gray-700/50 shadow-2xl transform transition-all duration-300 my-8'
              onClick={(e) => e.stopPropagation()}
            >
              {/* Backdrop Image - Only show on larger screens */}
              {movieDetails.backdrop_path && (
                <div
                  className='hidden md:block h-48 lg:h-80 xl:h-96 bg-cover bg-center relative bg-gray-900/30 w-full'
                  style={{
                    backgroundImage: `url(https://image.tmdb.org/t/p/original${movieDetails.backdrop_path})`,
                  }}
                >
                  <div className='absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent' />
                </div>
              )}

              {/* Movie Content */}
              <div className='p-4 sm:p-6 md:p-8 relative md:-mt-16 lg:-mt-20 xl:-mt-24'>
                <div className='flex flex-col items-center md:items-start md:flex-row gap-4 sm:gap-6 lg:gap-8'>
                  {/* Poster */}
                  <div className='w-40 h-60 sm:w-48 sm:h-72 lg:w-56 lg:h-84 xl:w-64 xl:h-96 flex-shrink-0 -mt-16 md:-mt-24 lg:-mt-28 xl:-mt-32 bg-gray-800 rounded-xl shadow-2xl overflow-hidden border-2 border-white/10 transition-all duration-300 hover:border-white/30 hover:shadow-lg hover:shadow-white/10'>
                    {movieDetails.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movieDetails.poster_path}`}
                        alt={movieDetails.title}
                        className='w-full h-full object-cover transition-transform duration-500 hover:scale-105'
                        loading='lazy'
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/300x450?text=Poster+Not+Available';
                        }}
                      />
                    ) : (
                      <div className='w-full h-full flex items-center justify-center bg-gray-800 text-gray-500'>
                        <span className='text-center p-4'>No poster available</span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className='flex-1 w-full mt-4 md:mt-0 space-y-4 overflow-hidden'>
                    <div>
                      <h1 className='text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 text-center md:text-left bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent'>{movieDetails.title}</h1>
                      <div className='flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-4 text-gray-300 text-sm sm:text-base'>
                        <span>{new Date(movieDetails.release_date).getFullYear()}</span>
                        <span className='hidden sm:inline text-gray-500'>•</span>
                        <span>{movieDetails.runtime ? `${Math.floor(movieDetails.runtime / 60)}h ${movieDetails.runtime % 60}m` : 'N/A'}</span>
                        <span className='hidden sm:inline text-gray-500'>•</span>
                        <div className='flex items-center gap-1 bg-gray-800/70 px-2 py-1 rounded-full border border-yellow-500/30'>
                          <span className='text-yellow-400'>★</span>
                          <span className='font-medium'>{movieDetails.vote_average.toFixed(1)}</span>
                          <span className='text-gray-400 text-xs'>({movieDetails.vote_count})</span>
                        </div>
                      </div>
                    </div>

                    <div className='flex flex-wrap justify-center md:justify-start gap-2'>
                      {movieDetails.genres?.map(genre => (
                        <span
                          key={genre.id}
                          className='bg-gray-800/70 text-white text-xs sm:text-sm px-3 py-1.5 rounded-full whitespace-nowrap 
                          border border-gray-600/50 hover:bg-gray-700/80 transition-colors duration-200'
                        >
                          {genre.name}
                        </span>
                      ))}
                    </div>

                    <div className='bg-gray-800/40 p-4 rounded-xl border border-gray-700/50'>
                      <h2 className='text-lg sm:text-xl font-semibold mb-2 text-center md:text-left text-gray-200'>Overview</h2>
                      <p className='text-gray-300 text-sm sm:text-base leading-relaxed max-h-40 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800/50'>
                        {movieDetails.overview || 'No overview available.'}
                      </p>
                    </div>

                    <div className='grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4 mt-6 text-sm sm:text-base bg-gray-900/40 p-4 rounded-xl border border-gray-700/30'>
                      <div className='bg-gray-800/50 p-3 rounded-lg hover:bg-gray-700/50 transition-all duration-200 border border-gray-700/30 hover:border-gray-600/50'>
                        <h3 className='font-semibold text-gray-400 text-sm'>Status</h3>
                        <p className='mt-1'>{movieDetails.status}</p>
                      </div>
                      <div className='bg-gray-800/50 p-3 rounded-lg hover:bg-gray-700/50 transition-all duration-200 border border-gray-700/30 hover:border-gray-600/50'>
                        <h3 className='font-semibold text-gray-400 text-sm'>Release Date</h3>
                        <p className='mt-1'>{new Date(movieDetails.release_date).toLocaleDateString()}</p>
                      </div>
                      <div className='bg-gray-800/50 p-3 rounded-lg hover:bg-gray-700/50 transition-all duration-200 border border-gray-700/30 hover:border-gray-600/50'>
                        <h3 className='font-semibold text-gray-400 text-sm'>Language</h3>
                        <p className='mt-1'>{movieDetails.original_language.toUpperCase()}</p>
                      </div>
                      <div className='bg-gray-800/50 p-3 rounded-lg hover:bg-gray-700/50 transition-all duration-200 border border-gray-700/30 hover:border-gray-600/50'>
                        <h3 className='font-semibold text-gray-400 text-sm'>Budget</h3>
                        <p className='mt-1'>${movieDetails.budget.toLocaleString() || 'N/A'}</p>
                      </div>
                    </div>

                    {movieDetails.videos?.results?.length > 0 && (
                      <div className='mt-8'>
                        <h2 className='text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-center md:text-left'>Trailer</h2>
                        <div className='aspect-w-16 aspect-h-9'>
                          <div className='relative pt-[56.25%]'>
                            <iframe
                              className='absolute top-0 left-0 w-full h-full rounded-lg'
                              src={`https://www.youtube.com/embed/${movieDetails.videos.results[0].key}`}
                              title={movieDetails.videos.results[0].name}
                              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                              allowFullScreen
                              loading='lazy'
                            ></iframe>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Streaming Providers Section */}
                    <div className='mt-8 bg-gray-900/40 p-4 sm:p-5 rounded-xl border border-gray-700/50 hover:border-gray-600/50 transition-colors duration-200'>
                      <h2 className='text-xl sm:text-2xl font-bold mb-4 text-center md:text-left bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent'>
                        Where to Watch
                      </h2>
                      {streamingProviders ? (
                        <div className='bg-gray-800/30 p-4 rounded-lg'>
                          {(streamingProviders.flatrate || streamingProviders.rent || streamingProviders.buy) ? (
                            <div className='space-y-6'>
                              {streamingProviders.flatrate && (
                                <div className='bg-gray-800/30 p-4 rounded-xl'>
                                  <h3 className='text-lg font-semibold text-white mb-3 flex items-center gap-2'>
                                    <span className='w-1.5 h-1.5 bg-blue-400 rounded-full'></span>
                                    Stream
                                  </h3>
                                  <div className='flex flex-wrap gap-4 sm:gap-5 justify-center md:justify-start'>
                                    {streamingProviders.flatrate.map(provider => (
                                      <a
                                        key={provider.provider_id}
                                        href={`https://www.themoviedb.org/movie/${movieDetails.id}/watch?locale=US`}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        className='flex flex-col items-center group'
                                      >
                                        <img
                                          src={`https://image.tmdb.org/t/p/w200${provider.logo_path}`}
                                          alt={provider.provider_name}
                                          className='w-12 h-12 sm:w-14 sm:h-14 object-contain rounded-xl bg-white/90 p-1.5 group-hover:scale-110 transition-all duration-300 shadow-md group-hover:shadow-lg group-hover:shadow-blue-500/20 flex-shrink-0'
                                          loading='lazy'
                                          onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://via.placeholder.com/100x100?text=Logo';
                                          }}
                                        />
                                        <span className='text-xs font-medium text-gray-300 mt-1.5 text-center group-hover:text-white transition-colors max-w-[80px] truncate'>
                                          {provider.provider_name}
                                        </span>
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {streamingProviders.rent && (
                                <div>
                                  <h3 className='text-lg font-semibold text-white mb-3 flex items-center gap-2'>
                                    <span className='w-1.5 h-1.5 bg-purple-400 rounded-full'></span>
                                    Rent
                                  </h3>
                                  <div className='flex flex-wrap gap-4 sm:gap-5 justify-center md:justify-start'>
                                    {streamingProviders.rent.map(provider => (
                                      <a
                                        key={provider.provider_id}
                                        href={`https://www.themoviedb.org/movie/${movieDetails.id}/watch?locale=US`}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        className='flex flex-col items-center group'
                                      >
                                        <img
                                          src={`https://image.tmdb.org/t/p/w200${provider.logo_path}`}
                                          alt={provider.provider_name}
                                          className='w-12 h-12 sm:w-14 sm:h-14 object-contain rounded-xl bg-white/90 p-1.5 group-hover:scale-110 transition-all duration-300 shadow-md group-hover:shadow-lg group-hover:shadow-blue-500/20 flex-shrink-0'
                                          loading='lazy'
                                          onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://via.placeholder.com/100x100?text=Logo';
                                          }}
                                        />
                                        <span className='text-xs font-medium text-gray-300 mt-1.5 text-center group-hover:text-white transition-colors max-w-[80px] truncate'>
                                          {provider.provider_name}
                                        </span>
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {streamingProviders.buy && (
                                <div>
                                  <h3 className='text-lg font-medium text-gray-300 mb-2'>Buy</h3>
                                  <div className='flex flex-wrap gap-4 sm:gap-5 justify-center md:justify-start'>
                                    {streamingProviders.buy.map(provider => (
                                      <a
                                        key={provider.provider_id}
                                        href={`https://www.themoviedb.org/movie/${movieDetails.id}/watch?locale=US`}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        className='flex flex-col items-center group'
                                      >
                                        <img
                                          src={`https://image.tmdb.org/t/p/w200${provider.logo_path}`}
                                          alt={provider.provider_name}
                                          className='w-12 h-12 sm:w-14 sm:h-14 object-contain rounded-xl bg-white/90 p-1.5 group-hover:scale-110 transition-all duration-300 shadow-md group-hover:shadow-lg group-hover:shadow-blue-500/20 flex-shrink-0'
                                          loading='lazy'
                                          onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://via.placeholder.com/100x100?text=Logo';
                                          }}
                                        />
                                        <span className='text-xs font-medium text-gray-300 mt-1.5 text-center group-hover:text-white transition-colors max-w-[80px] truncate'>
                                          {provider.provider_name}
                                        </span>
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className='text-gray-400 text-center py-6'>
                              <p>No streaming options available.</p>
                              <p className='text-sm mt-1'>Check back later or look for this title on your favorite streaming platforms.</p>
                            </div>
                          )}

                          <div className='mt-6 text-xs text-gray-500'>
                            <p>Powered by TMDB. Availability may vary by region.</p>
                            <p>Clicking on a provider will take you to their website where you can rent, buy, or stream this title.</p>
                          </div>
                        </div>
                      ) : (
                        <div className='text-gray-400'>
                          Loading streaming options...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className='text-center text-white text-xl'>Error loading movie details</div>
          )}
        </div>
      </div>
    )
  }
}

// Hide scrollbar but keep functionality
const styles = `
  .hide-scrollbar::-webkit-scrollbar {
    display: none;
    height: 4px;
  }
  .hide-scrollbar::-webkit-scrollbar-thumb {
    background-color: #4b5563;
    border-radius: 4px;
  }
  .hide-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
    scrollbar-color: #4b5563 transparent;
  }
  html {
    scroll-behavior: smooth;
  }
  body {
    overflow-x: hidden;
  }
`

// Add global styles
const styleElement = document.createElement('style')
styleElement.textContent = styles
document.head.appendChild(styleElement)

export default App
