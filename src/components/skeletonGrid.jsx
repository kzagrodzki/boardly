import React, { useMemo } from 'react';

// Pojedynczy pulsujący klocek
function SkeletonCard({ height }) {
  return (
    <div
      className="w-full animate-pulse rounded-[20px] bg-[#DBDBDB50] opacity-60"
      style={{ height: height }}
    ></div>
  );
}

// Cała siatka pulsujących klocków
function SkeletonGrid({
  deviceType,
  desktopColumns = 3,
  tabletColumns = 3,
  colMaxWidth = 'lg:max-w-[340px]',
}) {
  const columnsData = useMemo(() => {
    let numColumns = desktopColumns;
    if (deviceType === 'mobile') numColumns = 2;
    else if (deviceType === 'tablet') numColumns = tabletColumns;

    // Przygotowujemy zestawy różnych wysokości, żeby zasymulować prawdziwe zdjęcia o różnych proporcjach
    const heightPresets = [
      ['250px', '320px', '200px', '350px'],
      ['300px', '220px', '360px', '250px'],
      ['200px', '350px', '280px', '220px'],
      ['340px', '250px', '300px', '320px'],
      ['280px', '300px', '240px', '360px'],
    ];

    // Tworzymy kolumny przypisując im odpowiednie presety wysokości
    const cols = Array.from(
      { length: numColumns },
      (_, i) => heightPresets[i % heightPresets.length],
    );

    return cols;
  }, [deviceType, desktopColumns, tabletColumns]);

  return (
    <div className="flex w-full justify-center gap-x-3 px-3 lg:gap-x-8 lg:px-8">
      {columnsData.map((colHeights, colIndex) => (
        <div
          key={colIndex}
          className={`flex w-0 flex-1 flex-col gap-y-3 lg:gap-y-8 ${colMaxWidth}`}
        >
          {colHeights.map((h, i) => (
            <SkeletonCard key={i} height={h} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default SkeletonGrid;
