export default function Loading() {
  return (
    <div className="pm-container py-16">
      <div className="pm-skeleton mx-auto h-10 w-72" />
      <div className="pm-skeleton mx-auto mt-4 h-5 w-96 max-w-full" />
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="pm-card overflow-hidden">
            <div className="pm-skeleton h-44 rounded-none" />
            <div className="space-y-3 p-5">
              <div className="pm-skeleton h-4 w-1/3" />
              <div className="pm-skeleton h-5 w-full" />
              <div className="pm-skeleton h-10 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
