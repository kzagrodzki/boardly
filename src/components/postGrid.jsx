import React, { useMemo } from 'react';
import PostCard from './postCard';

function PostGrid({
  items,
  deviceType,
  emptyMessage = 'No posts found.',
  desktopColumns = 3,
  tabletColumns = 3,
  colMaxWidth = 'lg:max-w-[340px]',
}) {
  const columnsData = useMemo(() => {
    let numColumns = desktopColumns;
    if (deviceType === 'mobile') numColumns = 2;
    else if (deviceType === 'tablet') numColumns = tabletColumns;

    const cols = Array.from({ length: numColumns }, () => []);

    items.forEach((item, i) => {
      cols[i % numColumns].push(item);
    });

    return cols;
  }, [deviceType, items, desktopColumns, tabletColumns]);

  if (!items || items.length === 0) {
    return (
      <div className="mt-10 w-full text-center font-Outfit text-xl font-medium text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex w-full justify-center gap-x-3 px-3 lg:gap-x-8 lg:px-8">
      {columnsData.map((columnItems, colIndex) => (
        <div
          key={colIndex}
          className={`flex w-0 flex-1 flex-col gap-y-3 lg:gap-y-8 ${colMaxWidth}`}
        >
          {columnItems.map((item, i) => (
            <PostCard key={item.id || i} {...item} deviceType={deviceType} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default PostGrid;
