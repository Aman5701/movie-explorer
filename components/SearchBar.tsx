"use client";
import { useState, useEffect } from "react";

export default function SearchBar({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("recentSearches") || "[]");
    setRecent(stored);
  }, []);

  const handleSearch = () => {
    if (!query.trim()) return;
    onSearch(query);
    const updated = [query, ...recent.filter((item) => item !== query)].slice(0, 6);
    setRecent(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // prevent page reload on Enter
      handleSearch();
    }
  };

  return (
    <div className="text-center space-y-4">
      <div className="flex justify-center gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search movies..."
          className="px-4 py-3 rounded-lg text-black w-72 md:w-96 outline-none"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 px-5 py-3 rounded-lg hover:bg-blue-700 text-white font-semibold"
        >
          Search
        </button>
      </div>

      {/* Recently searched chips */}
      {recent.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 mt-3">
          {recent.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(item);
                onSearch(item);
              }}
              className="bg-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-600 transition"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}