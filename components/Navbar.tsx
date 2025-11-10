"use client";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  return (
    <nav className="bg-linear-to-r from-gray-900 via-gray-800 to-gray-900 py-4 px-6 shadow-lg flex justify-between items-center">
      <Link href="/" className="text-2xl font-extrabold gradient-text hover:opacity-80 transition">
        🎬 CineScope
      </Link>
      <ThemeToggle />
      <Link
        href="/watchlist"
        className="text-gray-300 hover:text-white transition font-medium"
      >
        ⭐ Watchlist
      </Link>
    </nav>
  );
}