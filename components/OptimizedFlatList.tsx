
import React, { useMemo, useCallback } from 'react';
import { FlatList, FlatListProps } from 'react-native';
import { logger } from '../utils/debugUtils';

interface OptimizedFlatListProps<T> extends FlatListProps<T> {
  data: T[];
  renderItem: ({ item, index }: { item: T; index: number }) => React.ReactElement;
  keyExtractor?: (item: T, index: number) => string;
  estimatedItemSize?: number;
}

export function OptimizedFlatList<T>({
  data,
  renderItem,
  keyExtractor,
  estimatedItemSize = 50,
  ...props
}: OptimizedFlatListProps<T>) {
  const memoizedData = useMemo(() => data, [data]);
  
  const memoizedRenderItem = useCallback(
    ({ item, index }: { item: T; index: number }) => {
      return renderItem({ item, index });
    },
    [renderItem]
  );

  const memoizedKeyExtractor = useCallback(
    (item: T, index: number) => {
      if (keyExtractor) {
        return keyExtractor(item, index);
      }
      // Fallback key extractor
      return `item-${index}`;
    },
    [keyExtractor]
  );

  const getItemLayout = useCallback(
    (data: any, index: number) => ({
      length: estimatedItemSize,
      offset: estimatedItemSize * index,
      index,
    }),
    [estimatedItemSize]
  );

  const onEndReached = useCallback(() => {
    logger.debug('FlatList reached end');
    props.onEndReached?.();
  }, [props.onEndReached]);

  return (
    <FlatList
      {...props}
      data={memoizedData}
      renderItem={memoizedRenderItem}
      keyExtractor={memoizedKeyExtractor}
      getItemLayout={data?.length && estimatedItemSize ? getItemLayout : undefined}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      initialNumToRender={10}
      windowSize={10}
      legacyImplementation={false}
    />
  );
}
