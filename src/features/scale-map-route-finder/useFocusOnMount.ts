import { useEffect, useRef } from 'react';

/**
 * SPA 단계가 바뀌었을 때 키보드 사용자가 새 화면의 시작점을 바로 찾게 합니다.
 * heading은 탭 순서를 늘리지 않도록 -1 tabindex와 함께 사용합니다.
 */
export default function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return ref;
}
