"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import MovieCard from "./MovieCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Movie = {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
};

export default function MovieCategoryRow({
  title,
  fetchUrl,
}: {
  title: string;
  fetchUrl: string;
}) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrollX, setScrollX] = useState(0);

  useEffect(() => {
    async function fetchMovies() {
      try {
        const res = await fetch(fetchUrl);
        const data = await res.json();
        setMovies(data.results || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchMovies();
  }, [fetchUrl]);

  const scroll = (direction: "left" | "right") => {
    const container = document.getElementById(title);
    if (!container) return;
    const amount = 600;
    const newScrollX =
      direction === "left" ? scrollX - amount : scrollX + amount;
    container.scrollTo({
      left: newScrollX,
      behavior: "smooth",
    });
    setScrollX(newScrollX);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative mb-16 group"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <h2 className="text-3xl font-extrabold bg-linear-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent drop-shadow-lg tracking-wide">
          {title}
        </h2>
        <div className="hidden md:flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={() => scroll("left")}
            className="p-2 rounded-full bg-gray-700/70 hover:bg-gray-600 text-white"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => scroll("right")}
            className="p-2 rounded-full bg-gray-700/70 hover:bg-gray-600 text-white"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Movie Row */}
      <motion.div
        id={title}
        className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar pb-4"
      >
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="w-44 h-72 rounded-2xl bg-linear-to-br from-gray-800 to-gray-700 animate-pulse shadow-lg"
              />
            ))
          : movies.map((movie) => (
              <motion.div
                key={movie.id}
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="min-w-[180px] cursor-pointer transform-gpu"
              >
                <div className="relative group">
                  <MovieCard
                    movie={{
                      Title: movie.title,
                      Year: movie.release_date?.split("-")[0],
                      imdbID: movie.id.toString(),
                      Poster: movie.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : "/no-image.jpg",
                    }}
                  />
                </div>
              </motion.div>
            ))}
      </motion.div>

      {/* Subtle Divider */}
      <div className="h-px w-full bg-linear-to-r from-transparent via-gray-700 to-transparent mt-8"></div>
    </motion.div>
  );
}
