export const getWatchlist = () => {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem("watchlist") || "[]");
};

export const addToWatchlist = (movie: any) => {
  const list = getWatchlist();
  if (!list.some((m: any) => m.imdbID === movie.imdbID)) {
    list.push(movie);
    localStorage.setItem("watchlist", JSON.stringify(list));
  }
};

export const removeFromWatchlist = (id: string) => {
  const list = getWatchlist().filter((m: any) => m.imdbID !== id);
  localStorage.setItem("watchlist", JSON.stringify(list));
};