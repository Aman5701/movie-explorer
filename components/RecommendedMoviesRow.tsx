"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import MovieCard from "./MovieCard";
import { aiSuggestMovies } from "@/lib/aiRecommender";

const TMDB_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

type WatchlistMovie = {
  imdbID: string;
  id?: number | string;
  Title?: string;
  title?: string;
  Poster?: string;
  poster_path?: string | null;
  release_date?: string;
  Year?: string;
  genre_ids?: number[];
};

export default function RecommendedMoviesRow() {
  const [movies, setMovies] = useState<WatchlistMovie[]>([]);
  const [aiComment, setAiComment] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const fetchRecommendations = async () => {
    setLoading(true);

    const rawWatchlist: WatchlistMovie[] = JSON.parse(
      localStorage.getItem("watchlist") || "[]"
    );

    if (!rawWatchlist.length) {
      setMovies([]);
      setAiComment("");
      setLoading(false);
      return;
    }

    // Normalize watchlist
    const watchlist: WatchlistMovie[] = rawWatchlist.map(
      (m: WatchlistMovie) => ({
        imdbID: m.imdbID || m.id?.toString() || "",
        Title: m.Title || m.title || "Unknown",
        Poster:
          m.Poster ||
          (m.poster_path
            ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
            : "/no-image.jpg"),
        release_date: m.release_date || m.Year || "",
        genre_ids: m.genre_ids || [],
      })
    );

    // Remove old cache
    localStorage.removeItem("ai_recommendations");

    // Extract top genres
    const genreCount: Record<number, number> = {};
    watchlist.forEach((m: WatchlistMovie) => {
      m.genre_ids?.forEach((id: number) => {
        genreCount[id] = (genreCount[id] || 0) + 1;
      });
    });

    const sortedGenres = Object.entries(genreCount)
      .sort(([, a], [, b]) => b - a)
      .map(([id]) => parseInt(id));

    // Fetch TMDB movies by top genres
    let tmdbMovies: WatchlistMovie[] = [];
    if (sortedGenres.length > 0) {
      const genreStr = sortedGenres.slice(0, 2).join(",");
      const res = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_KEY}&with_genres=${genreStr}&sort_by=popularity.desc`
      );
      const data = await res.json();
      tmdbMovies = data.results || [];
    }

    // AI suggestions
    const aiMovies = await aiSuggestMovies(
      watchlist.map((m: WatchlistMovie) => m.Title || "")
    );
    const aiText = aiMovies
      .map(
        (m: { title: string; reason: string }) => `• ${m.title}: ${m.reason}`
      )
      .join("\n");

    // Merge TMDB + AI suggestions
    const combined: WatchlistMovie[] = [
      ...tmdbMovies,
      ...(aiMovies || []).map((m, index) => ({
        title: m.title,
        id: `ai-${m.title}`,
        imdbID: `ai-${m.title}-${index}`,
        poster_path: null,
        release_date: "",
      })),
    ];

    // Cache for next time
    localStorage.setItem(
      "ai_recommendations",
      JSON.stringify({ movies: combined.slice(0, 20), aiComment: aiText })
    );

    setMovies(combined.slice(0, 20));
    setAiComment(aiText);
    setLoading(false);
  };

  useEffect(() => {
    fetchRecommendations();

    // Listen for live updates
    const listener = () => fetchRecommendations();
    window.addEventListener("watchlistUpdated", listener);
    return () => window.removeEventListener("watchlistUpdated", listener);
  }, []);

  if (loading)
    return (
      <div className="mt-20 text-center text-gray-400 animate-pulse">
        Analyzing your taste... 🍿
      </div>
    );

  if (!movies.length)
    return (
      <p className="text-center text-gray-500 mt-20">
        Add some movies to your watchlist to get personalized recommendations 🎞️
      </p>
    );

  return (
    <motion.div
      className="mt-20"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <h2 className="text-3xl font-extrabold mb-4 gradient-text">
        🎯 Recommended Movies
      </h2>

      {/* {aiComment && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 mb-6">
          <p className="text-gray-300 whitespace-pre-line">
            <strong className="text-blue-400">AI Insight:</strong>
            <br />
            {aiComment}
          </p>
        </div>
      )} */}

      <div className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar pb-4">
        {movies.map((movie: WatchlistMovie) => (
          <div key={movie.id} className="min-w-[180px]">
            <MovieCard
              movie={{
                Title: movie.title || "Unknown",
                Year: movie.release_date?.split("-")[0] || "N/A",
                imdbID: movie.id?.toString() || "unknown",
                Poster: movie.poster_path || movie.Poster || "/no-image.jpg",
              }}
            />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
