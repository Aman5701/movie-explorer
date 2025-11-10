"use client";

import { useEffect, useState } from "react";
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "@/utils/localStorageUtils";

export default function WatchlistButton({ movie }: { movie: any }) {
  const [inList, setInList] = useState(false);

  // Normalize the movie data to store full info (important for AI recommendations)
  const normalizedMovie = {
    id: movie.id || movie.imdbID,
    imdbID: movie.imdbID || movie.id?.toString(),
    title: movie.title || movie.Title,
    Poster:
      movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : movie.Poster || "/no-image.jpg",
    release_date: movie.release_date || movie.Year || "",
    genre_ids: movie.genre_ids || [],
  };

  useEffect(() => {
    const list = getWatchlist();
    setInList(list.some((m: any) => m.imdbID === normalizedMovie.imdbID));
  }, [normalizedMovie.imdbID]);

  const toggleWatchlist = () => {
    if (inList) {
      removeFromWatchlist(normalizedMovie.imdbID);
    } else {
      addToWatchlist(normalizedMovie);
    }
    setInList(!inList);

    // Emit event so RecommendedMoviesRow updates automatically
    window.dispatchEvent(new CustomEvent("watchlistUpdated"));
  };

  return (
    <button
      onClick={toggleWatchlist}
      className={`px-3 py-1 rounded-lg border ${
        inList
          ? "border-yellow-500 text-yellow-400"
          : "border-gray-600 text-gray-400"
      } hover:bg-gray-800 transition-all duration-200`}
    >
      {inList ? "Remove" : "Add"}
    </button>
  );
}