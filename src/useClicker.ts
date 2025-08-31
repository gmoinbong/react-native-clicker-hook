import { useRef, useMemo, useCallback } from "react";

let Gesture: any;
try {
  Gesture = require("react-native-gesture-handler").Gesture;
} catch (error) {
  Gesture = null;
}

export interface UseClickerProps {
  onTap: (count: number) => void;
  maxDuration?: number;
  runOnJS?: boolean;
}

export const useClicker = ({
  onTap,
  maxDuration = 10,
  runOnJS = true,
}: UseClickerProps) => {
  const lastCountRef = useRef(0);

  const handleTouchesDown = useCallback(
    (e: any) => {
      const cur = e.allTouches?.length ?? 1;
      const delta = Math.max(0, cur - lastCountRef.current);
      if (delta > 0) {
        onTap(delta);
        lastCountRef.current = cur;
      }
    },
    [onTap]
  );

  const tapGesture = useMemo(() => {
    if (!Gesture) {
      throw new Error(
        "react-native-gesture-handler is required for useClicker hook"
      );
    }

    return Gesture.Tap()
      .maxDuration(maxDuration)
      .runOnJS(runOnJS)
      .onTouchesDown(handleTouchesDown)
      .onEnd(() => {
        lastCountRef.current = 0;
      })
      .onFinalize(() => {
        lastCountRef.current = 0;
      });
  }, [handleTouchesDown, maxDuration, runOnJS]);

  const resetCount = useCallback(() => {
    lastCountRef.current = 0;
  }, []);

  return {
    tapGesture,
    resetCount,
    currentCount: lastCountRef.current,
  };
};
