"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import WatchlistButton from "./WatchlistButton";

export default function MovieCard({ movie }: { movie: any }) {
  // detect whether this movie is from TMDB or OMDb
  const isTMDB = !!movie.id && !movie.imdbID;
  const tmdbPoster = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "/no-image.jpg";

  const poster =
    movie.Poster && movie.Poster !== "N/A" ? movie.Poster : tmdbPoster;

  const id = isTMDB ? movie.id : movie.imdbID;
  const source = isTMDB ? "tmdb" : "omdb";

  return (
    <motion.div
      className="w-48 h-88 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-blue-700/40 hover:border-blue-500 transition-all flex flex-col"
      whileHover={{ scale: 1.05 }}
    >
      {/* Poster */}
      <div className="w-full h-72 overflow-hidden">
        <img
          src={poster}
          alt={movie.title || movie.Title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="p-3 flex flex-col justify-between grow">
        <div>
          <h3 className="font-bold text-base mb-1 line-clamp-2">
            {movie.title || movie.Title}
          </h3>
          <p className="text-sm text-gray-400 mb-2">
            {(movie.release_date || movie.Year || "").split("-")[0]}
          </p>
        </div>

        <div className="flex justify-between items-center mt-auto">
          <Link
            href={`/movie/${id}?source=${source}`}
            className="text-blue-400 hover:text-blue-300 text-sm"
          >
            Details
          </Link>
          <WatchlistButton movie={movie} />
        </div>
      </div>
    </motion.div>
  );
}