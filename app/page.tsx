"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import axios from "axios";
import SearchBar from "@/components/SearchBar";
import SkeletonCard from "@/components/SkeletonCard";
import MovieCard from "@/components/MovieCard";
import CategorySection from "@/components/CategorySection";
import RecommendedMoviesRow from "@/components/RecommendedMoviesRow";

type Movie = {
  Title: string;
  Year: string;
  imdbID: string;
  Poster: string;
};

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [searched, setSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [totalResults, setTotalResults] = useState(0);

  const fetchMovies = async (searchQuery: string, pageNum = 1) => {
    if (!searchQuery.trim()) return;
    const key = process.env.NEXT_PUBLIC_OMDB_API_KEY;

    try {
      setLoading(true);
      setSearched(true);
      setQuery(searchQuery);

      const res = await axios.get(
        `https://www.omdbapi.com/?apikey=${key}&s=${searchQuery}&page=${pageNum}`
      );

      const nextPageRes =
        pageNum * 2 <= Math.ceil(parseInt(res.data.totalResults || "0") / 10)
          ? await axios.get(
              `https://www.omdbapi.com/?apikey=${key}&s=${searchQuery}&page=${
                pageNum + 1
              }`
            )
          : null;

      const combinedResults = [
        ...(res.data.Search || []),
        ...(nextPageRes?.data.Search || []),
      ];

      setMovies(combinedResults.slice(0, 20));
      setTotalResults(parseInt(res.data.totalResults || "0"));
      setPage(pageNum);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalResults / 20);

  return (
    <div className="min-h-screen text-white px-6 pb-16">
      {/* Hero Section */}
      <motion.div
        className="text-center mt-12 mb-10"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-5xl font-extrabold mb-4 gradient-text">
          Discover Movies You’ll Love
        </h1>
        <p className="text-gray-400 text-lg">
          Search, explore, and create your own cinematic watchlist 🎥
        </p>
      </motion.div>

      {/* Search Bar */}
      <SearchBar onSearch={(q) => fetchMovies(q, 1)} />

      {/* Movie Results */}
      <div className="mt-10">
        {loading ? (
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {Array.from({ length: 20 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </motion.div>
        ) : movies.length > 0 ? (
          <>
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {movies.map((movie, index) => (
                <MovieCard key={`${movie.imdbID}-${index}`} movie={movie} />
              ))}
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-10">
                <button
                  onClick={() => fetchMovies(query, Math.max(1, page - 1))}
                  disabled={page === 1}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    page === 1
                      ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  Prev
                </button>
                <span className="text-gray-300">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => fetchMovies(query, Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    page === totalPages
                      ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : searched ? (
          <p className="text-center text-gray-500 mt-20">
            No movies found. Try another search 🎞️
          </p>
        ) : (
          <>
            <p className="text-center text-gray-500 mt-20">
              Start typing above to explore the world of cinema 🍿
            </p>
            <CategorySection />
          </>
        )}
      </div>

      {/* Recommended Movies Row (AI-based) */}
      <RecommendedMoviesRow />
    </div>
  );
}