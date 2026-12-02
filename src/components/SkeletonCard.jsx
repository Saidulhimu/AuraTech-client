const SkeletonCard = () => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden animate-pulse">
      <div className="h-52 bg-zinc-800/80" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 bg-zinc-800 rounded" />
        <div className="h-5 w-4/5 bg-zinc-800 rounded" />
        <div className="h-3 w-full bg-zinc-800/70 rounded" />
        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
          <div className="h-6 w-24 bg-zinc-800 rounded" />
          <div className="h-9 w-24 bg-zinc-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
