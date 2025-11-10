"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import MovieCard from "./MovieCard";
import SkeletonCard from "./SkeletonCard";

const CATEGORIES = ["Action", "Comedy", "Horror", "Romance", "Sci-Fi"];

type Movie = {
  Title: string;
  Year: string;
  imdbID: string;
  Poster: string;
};

export default function CategorySection() {
  const [categoryMovies, setCategoryMovies] = useState<Record<string, Movie[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategoryMovies() {
      const API_KEY = process.env.NEXT_PUBLIC_OMDB_API_KEY;
      const results: Record<string, Movie[]> = {};

      try {
        for (const category of CATEGORIES) {
          const res = await fetch(
            `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(category)}`
          );
          const data = await res.json();
          // ✅ Only show 5 per category
          results[category] = data.Search ? data.Search.slice(0, 5) : [];
        }
        setCategoryMovies(results);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategoryMovies();
  }, []);

  return (
    <div className="space-y-10 mt-10">
      {CATEGORIES.map((category) => (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl font-bold mb-3 gradient-text">{category} Movies</h2>

          {/* Movie List or Skeleton */}
          <div className="flex overflow-x-auto gap-4 pb-3 no-scrollbar">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="shrink-0 w-48 h-88">
                  <SkeletonCard />
                </div>
              ))
            ) : categoryMovies[category]?.length ? (
              categoryMovies[category].map((movie) => (
                <div key={movie.imdbID} className="shrink-0 w-48 h-88">
                  <MovieCard movie={movie} />
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm mt-2">
                No {category} movies found 😢
              </p>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}