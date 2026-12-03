export default function StudentLoading() {
  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
          <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
        </div>
        <div className="h-40 animate-pulse rounded-2xl bg-zinc-200" />
      </div>
    </div>
  );
}
