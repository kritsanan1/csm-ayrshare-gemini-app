
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { debounce } from '../utils/performance';

export const useOptimizedState = (initialValue, debounceMs = 0) => {
  const [value, setValue] = useState(initialValue);
  const [debouncedValue, setDebouncedValue] = useState(initialValue);
  const isMountedRef = useRef(true);
  
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  const debouncedSetValue = useMemo(
    () => debounce((newValue) => {
      if (isMountedRef.current) {
        setDebouncedValue(newValue);
      }
    }, debounceMs),
    [debounceMs]
  );
  
  const optimizedSetValue = useCallback((newValue) => {
    if (isMountedRef.current) {
      setValue(newValue);
      if (debounceMs > 0) {
        debouncedSetValue(newValue);
      }
    }
  }, [debouncedSetValue, debounceMs]);
  
  return debounceMs > 0 
    ? [debouncedValue, optimizedSetValue, value] 
    : [value, optimizedSetValue];
};

export const useAsyncState = (initialValue) => {
  const [state, setState] = useState({
    data: initialValue,
    loading: false,
    error: null
  });
  
  const setAsyncState = useCallback(async (asyncFn) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const result = await asyncFn();
      setState({ data: result, loading: false, error: null });
      return result;
    } catch (error) {
      setState(prev => ({ ...prev, loading: false, error }));
      throw error;
    }
  }, []);
  
  return [state, setAsyncState];
};

export const usePrevious = (value) => {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  });
  return ref.current;
};
