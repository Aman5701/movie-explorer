export default function SkeletonCard() {
  return (
    <div className="animate-pulse bg-gray-800 rounded-xl overflow-hidden shadow-md">
      <div className="h-60 w-full bg-gray-700" />
      <div className="p-3 space-y-3">
        <div className="h-4 bg-gray-700 rounded w-3/4" />
        <div className="h-3 bg-gray-700 rounded w-1/2" />
      </div>
    </div>
  );
}