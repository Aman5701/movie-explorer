"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import axios from "axios";
import WatchlistButton from "@/components/WatchlistButton";

export default function MovieDetails() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const source = searchParams.get("source") || "omdb";

  const [movie, setMovie] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        let data;

        if (source === "tmdb") {
          const key = process.env.NEXT_PUBLIC_TMDB_API_KEY;
          const res = await axios.get(
            `https://api.themoviedb.org/3/movie/${id}?api_key=${key}&append_to_response=videos`
          );
          const m = res.data;

          // normalize TMDB movie structure to match OMDb fields
          data = {
            Title: m.title,
            Genre: m.genres?.map((g: any) => g.name).join(", "),
            Plot: m.overview,
            Poster: m.poster_path
              ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
              : "/no-image.jpg",
            imdbRating: m.vote_average
              ? (m.vote_average / 2).toFixed(1)
              : "N/A",
            imdbID: m.id,
            TrailerKey: m.videos?.results?.find(
              (v: any) =>
                v.type === "Trailer" && v.site === "YouTube"
            )?.key,
          };
        } else {
          const key = process.env.NEXT_PUBLIC_OMDB_API_KEY;
          const res = await axios.get(
            `https://www.omdbapi.com/?apikey=${key}&i=${id}`
          );
          data = res.data;
        }

        setMovie(data);
      } catch (err) {
        console.error("Error fetching movie details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, source]);

  // 💀 Skeleton Loader
  const Skeleton = () => (
    <div className="flex flex-col md:flex-row gap-8 mt-8 animate-pulse">
      <div className="w-full md:w-1/3 h-[450px] bg-gray-800 rounded-2xl" />
      <div className="flex-1 space-y-4">
        <div className="h-10 bg-gray-800 rounded w-3/4" />
        <div className="h-6 bg-gray-800 rounded w-1/3" />
        <div className="h-24 bg-gray-800 rounded" />
        <div className="h-6 bg-gray-800 rounded w-1/4" />
        <div className="flex gap-4 mt-4">
          <div className="h-10 w-28 bg-gray-800 rounded-lg" />
          <div className="h-10 w-28 bg-gray-800 rounded-lg" />
          <div className="h-10 w-32 bg-gray-800 rounded-lg" />
        </div>
      </div>
    </div>
  );

  if (loading) return <Skeleton />;

  if (!movie)
    return (
      <p className="text-center text-gray-400 mt-10">
        ❌ Movie details not found.
      </p>
    );

  const trailerUrl = movie.TrailerKey
    ? `https://www.youtube.com/watch?v=${movie.TrailerKey}`
    : `https://www.youtube.com/results?search_query=${movie.Title}+trailer`;

  return (
    <motion.div
      className="flex flex-col md:flex-row gap-8 mt-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <img
        src={movie.Poster}
        alt={movie.Title}
        className="w-full md:w-1/3 rounded-2xl shadow-lg"
      />
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold gradient-text">
          {movie.Title}
        </h1>
        <p className="text-gray-400">{movie.Genre || "Unknown Genre"}</p>
        <p className="leading-relaxed text-gray-300">{movie.Plot}</p>
        <p className="text-yellow-400 font-medium">
          ⭐ {movie.imdbRating}
        </p>

        <div className="flex flex-wrap gap-4 mt-4">
          <a
            href={trailerUrl}
            target="_blank"
            className="bg-red-600 px-5 py-2 rounded-lg hover:bg-red-700 transition font-semibold"
          >
            🎞 Trailer
          </a>
          {source === "omdb" && movie.imdbID && (
            <a
              href={`https://www.imdb.com/title/${movie.imdbID}`}
              target="_blank"
              className="bg-gray-700 px-5 py-2 rounded-lg hover:bg-gray-800 font-semibold"
            >
              IMDb
            </a>
          )}
          <WatchlistButton movie={movie} />
        </div>
      </div>
    </motion.div>
  );
}