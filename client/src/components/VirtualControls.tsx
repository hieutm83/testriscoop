import React, { useCallback, useEffect, useRef } from "react";
import { Box, IconButton } from "@mui/material";
import {
  KeyboardArrowLeft,
  KeyboardArrowRight,
  KeyboardArrowDown,
  KeyboardArrowUp,
  CompareArrows,
  RotateLeft,
} from "@mui/icons-material";

interface VirtualControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onMoveDown: () => void;               // (giữ nguyên prop nếu game còn dùng soft drop ở nơi khác)
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onHardDrop: () => void;
  onHold: () => void;

  onMoveLeftRelease: () => void;
  onMoveRightRelease: () => void;
  onMoveDownRelease: () => void;
  onRotateLeftRelease: () => void;
  onRotateRightRelease: () => void;
  onHardDropRelease: () => void;
  onHoldRelease: () => void;
}

const VirtualControls: React.FC<VirtualControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onMoveDown, // chưa dùng ở UI này, nhưng giữ để không phá API
  onRotateLeft,
  onRotateRight,
  onHardDrop,
  onHold,

  onMoveLeftRelease,
  onMoveRightRelease,
  onMoveDownRelease, // chưa dùng ở UI này
  onRotateLeftRelease,
  onRotateRightRelease,
  onHardDropRelease,
  onHoldRelease,
}) => {
  const intervalRefs = useRef<{ [key: string]: number | null }>({});
  const isActiveRefs = useRef<{ [key: string]: boolean }>({});

  const handleStart = useCallback(
    (action: () => void, key: string, isRepeatable = false) => {
      if (isActiveRefs.current[key]) return;

      isActiveRefs.current[key] = true;

      const existingInterval = intervalRefs.current[key];
      if (existingInterval) {
        clearInterval(existingInterval);
        intervalRefs.current[key] = null;
      }

      // Thực thi ngay
      action();

      // Lặp cho phím di chuyển trái/phải khi giữ
      if (isRepeatable) {
        intervalRefs.current[key] = window.setInterval(() => {
          action();
        }, 120);
      }
    },
    []
  );

  const handleEnd = useCallback((key: string) => {
    if (!isActiveRefs.current[key]) return;

    isActiveRefs.current[key] = false;

    const interval = intervalRefs.current[key];
    if (interval) {
      clearInterval(interval);
      intervalRefs.current[key] = null;
    }
  }, []);

  // ===== Keyboard mapping theo yêu cầu =====
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key; // "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"
      const prevent = () => {
        e.preventDefault();
        e.stopPropagation();
      };

      switch (k) {
        case "ArrowLeft":
          prevent();
          handleStart(onMoveLeft, "left", true);
          break;
        case "ArrowRight":
          prevent();
          handleStart(onMoveRight, "right", true);
          break;
        case "ArrowUp": // rotate
          prevent();
          handleStart(onRotateRight, "rotateR", false);
          break;
        case "ArrowDown": // hard drop
          prevent();
          handleStart(onHardDrop, "hardDrop", false);
          break;
        default:
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          handleEnd("left");
          onMoveLeftRelease();
          break;
        case "ArrowRight":
          handleEnd("right");
          onMoveRightRelease();
          break;
        case "ArrowUp":
          handleEnd("rotateR");
          onRotateRightRelease();
          break;
        case "ArrowDown":
          handleEnd("hardDrop");
          onHardDropRelease();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    handleStart,
    handleEnd,
    onMoveLeft,
    onMoveRight,
    onRotateRight,
    onHardDrop,
    onMoveLeftRelease,
    onMoveRightRelease,
    onRotateRightRelease,
    onHardDropRelease,
  ]);

  const buttonStyle = {
    width: "100%",
    height: "100%",
    borderRadius: 12,
    backgroundColor: "rgba(0, 170, 255, 0.85)",
    backdropFilter: "blur(10px)",
    border: "2px solid rgba(0, 170, 255, 0.9)",
    color: "white",
    "&:active": {
      backgroundColor: "rgba(255, 107, 53, 0.9)",
      transform: "scale(0.94)",
      borderColor: "rgba(255, 107, 53, 1)",
      boxShadow: "0 0 20px rgba(255, 107, 53, 0.5)",
    },
    "&:hover": {
      backgroundColor: "rgba(0, 170, 255, 0.9)",
      boxShadow: "0 0 15px rgba(0, 170, 255, 0.4)",
    },
    transition: "all 0.1s ease",
    boxShadow:
      "0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
  } as const;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "1vw",
        alignItems: "flex-end",
        px: "2vw",
        py: 1.5,
        opacity: 0.5,
      }}
    >
      {/* Left */}
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", aspectRatio: "1" }}>
        <IconButton
          sx={buttonStyle}
          onPointerDown={(e) => {
            e.preventDefault();
            handleStart(onMoveLeft, "left", true);
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            handleEnd("left");
            onMoveLeftRelease();
          }}
          onPointerLeave={(e) => {
            e.preventDefault();
            handleEnd("left");
            onMoveLeftRelease();
          }}
        >
          <KeyboardArrowLeft sx={{ fontSize: "min(8vw, 32px)" }} />
        </IconButton>
      </Box>

      {/* Right */}
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", aspectRatio: "1" }}>
        <IconButton
          sx={buttonStyle}
          onPointerDown={(e) => {
            e.preventDefault();
            handleStart(onMoveRight, "right", true);
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            handleEnd("right");
            onMoveRightRelease();
          }}
          onPointerLeave={(e) => {
            e.preventDefault();
            handleEnd("right");
            onMoveRightRelease();
          }}
        >
          <KeyboardArrowRight sx={{ fontSize: "min(8vw, 32px)" }} />
        </IconButton>
      </Box>

      {/* Drop (HARD DROP) = ArrowDown */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: "0.5vw" }}>
        <Box sx={{ flex: 1, aspectRatio: "1" }}>
          <IconButton
            sx={buttonStyle}
            onPointerDown={(e) => {
              e.preventDefault();
              handleStart(onHardDrop, "hardDrop");
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleEnd("hardDrop");
              onHardDropRelease();
            }}
            onPointerLeave={(e) => {
              e.preventDefault();
              handleEnd("hardDrop");
              onHardDropRelease();
            }}
            aria-label="Hard Drop"
            title="Hard Drop (ArrowDown)"
          >
            <KeyboardArrowDown sx={{ fontSize: "min(6vw, 24px)" }} />
          </IconButton>
        </Box>
      </Box>

      {/* Hold + Rotate Left (giữ nguyên nếu bạn vẫn dùng) */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: "0.5vw" }}>
        {/* Hold */}
        <Box sx={{ flex: 1, aspectRatio: "1" }}>
          <IconButton
            sx={buttonStyle}
            onPointerDown={(e) => {
              e.preventDefault();
              handleStart(onHold, "hold");
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleEnd("hold");
              onHoldRelease();
            }}
            onPointerLeave={(e) => {
              e.preventDefault();
              handleEnd("hold");
              onHoldRelease();
            }}
            aria-label="Hold"
            title="Hold (B nếu có)"
          >
            <CompareArrows sx={{ fontSize: "min(6vw, 24px)" }} />
          </IconButton>
        </Box>

        {/* Rotate Left (tuỳ game có dùng không) */}
        <Box sx={{ flex: 1, aspectRatio: "1" }}>
          <IconButton
            sx={buttonStyle}
            onPointerDown={(e) => {
              e.preventDefault();
              handleStart(onRotateLeft, "rotateL");
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleEnd("rotateL");
              onRotateLeftRelease();
            }}
            onPointerLeave={(e) => {
              e.preventDefault();
              handleEnd("rotateL");
              onRotateLeftRelease();
            }}
            aria-label="Rotate Left"
            title="Rotate Left"
          >
            <RotateLeft sx={{ fontSize: "min(6vw, 24px)" }} />
          </IconButton>
        </Box>
      </Box>

      {/* Rotate (CW) = ArrowUp */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: "0.5vw" }}>
        <Box sx={{ flex: 1, aspectRatio: "1" }}>
          <IconButton
            sx={buttonStyle}
            onPointerDown={(e) => {
              e.preventDefault();
              handleStart(onRotateRight, "rotateR");
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleEnd("rotateR");
              onRotateRightRelease();
            }}
            onPointerLeave={(e) => {
              e.preventDefault();
              handleEnd("rotateR");
              onRotateRightRelease();
            }}
            aria-label="Rotate"
            title="Rotate (ArrowUp)"
          >
            <KeyboardArrowUp sx={{ fontSize: "min(6vw, 24px)" }} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
};

export default VirtualControls;
