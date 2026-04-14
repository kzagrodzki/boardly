import React, { useRef, useCallback } from 'react';

function InfiniteScrollTrigger({
  hasMore,
  isLoading,
  isFetchingMore,
  onLoadMore,
}) {
  const observer = useRef();

  const lastElementRef = useCallback(
    (node) => {
      // Jeśli ładujemy lub nie ma już więcej postów, ignorujemy
      if (isLoading || isFetchingMore || !hasMore) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          // Jeśli div pojawia się na ekranie, odpalamy funkcję pobierającą
          if (entries[0].isIntersecting) {
            onLoadMore();
          }
        },
        { threshold: 0.1, rootMargin: '100px' },
      );

      if (node) observer.current.observe(node);
    },
    [isLoading, isFetchingMore, hasMore, onLoadMore],
  );

  // Jeśli nie ma więcej postów, w ogóle nie renderujemy dolnego paska
  if (!hasMore) return null;

  return (
    <div
      ref={lastElementRef}
      className="mt-6 flex h-20 w-full items-center justify-center pb-8"
    >
      {isFetchingMore && (
        <span className="font-Outfit font-medium text-gray-500">
          Loading more...
        </span>
      )}
    </div>
  );
}

export default InfiniteScrollTrigger;
