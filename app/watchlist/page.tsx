"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getWatchlist } from "@/utils/localStorageUtils";
import MovieCard from "@/components/MovieCard";

type Movie = {
  imdbID: string;
  id?: number | string;
  Title?: string;
  title?: string;
  Year?: string;
  release_date?: string;
  Poster?: string;
  poster_path?: string;
  genre_ids?: number[];
};

export default function WatchlistPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const list = getWatchlist() || [];

      const normalized = list.map((m: any) => ({
        imdbID: m.imdbID || m.id?.toString(),
        Title: m.Title || m.title,
        Year: m.Year || m.release_date?.split("-")[0] || "N/A",
        Poster:
          m.Poster ||
          (m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : "/no-image.jpg"),
      }));

      setMovies(normalized);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  const Skeleton = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 animate-pulse mt-8">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-gray-800 rounded-2xl overflow-hidden">
          <div className="h-64 bg-gray-700" />
          <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-700 rounded w-3/4" />
            <div className="h-3 bg-gray-700 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
      <h1 className="text-3xl font-extrabold mb-8 gradient-text">⭐ Your Watchlist</h1>

      {loading ? (
        <Skeleton />
      ) : movies.length > 0 ? (
        <motion.div layout className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </motion.div>
      ) : (
        <p className="text-gray-400 text-center mt-20">
          You haven’t added any movies yet 🎥
        </p>
      )}
    </motion.div>
  );
}