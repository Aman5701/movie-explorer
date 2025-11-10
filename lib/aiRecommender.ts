export async function aiSuggestMovies(watchlistTitles: string[]) {
  if (!watchlistTitles.length) return [];

  try {
    const res = await fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titles: watchlistTitles }),
    });

    if (!res.ok) {
      console.error("AI API returned error:", res.statusText);
      return [];
    }

    const data = await res.json();
    console.log("AI raw data:", data);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("AI Recommendation Error:", err);
    return [];
  }
}
