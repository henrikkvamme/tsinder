import { View } from "@tarojs/components";
import React, { useRef, useState } from "react";

import "./index.scss";

interface SwipeableCardProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  isTop?: boolean;
}

export default function SwipeableCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  isTop = false,
}: SwipeableCardProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: any) => {
    if (!isTop || isAnimating) return;

    const touch = e.touches[0];
    setStartPos({ x: touch.clientX, y: touch.clientY });
    setIsDragging(true);
  };

  const handleTouchMove = (e: any) => {
    if (!isDragging || !isTop) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - startPos.x;
    const deltaY = touch.clientY - startPos.y;

    setPosition({ x: deltaX, y: deltaY });
  };

  const handleTouchEnd = () => {
    if (!isDragging || !isTop) return;

    setIsDragging(false);

    const swipeThreshold = 100;
    const absX = Math.abs(position.x);
    const absY = Math.abs(position.y);

    // Check for swipe actions
    if (absX > swipeThreshold || absY > swipeThreshold) {
      setIsAnimating(true);

      if (absX > absY) {
        // Horizontal swipe
        if (position.x > 0) {
          // Swipe right (like)
          animateSwipe("right");
          setTimeout(() => {
            onSwipeRight?.();
            resetCard();
          }, 300);
        }
        else {
          // Swipe left (pass)
          animateSwipe("left");
          setTimeout(() => {
            onSwipeLeft?.();
            resetCard();
          }, 300);
        }
      }
      else {
        // Vertical swipe (super like)
        if (position.y < 0) {
          animateSwipe("up");
          setTimeout(() => {
            onSwipeUp?.();
            resetCard();
          }, 300);
        }
        else {
          // Swipe down - just reset
          resetCard();
        }
      }
    }
    else {
      // Not enough distance, reset
      resetCard();
    }
  };

  const animateSwipe = (direction: "left" | "right" | "up") => {
    const multiplier = 1.5;
    const screenWidth = 375; // Default screen width
    const screenHeight = 667; // Default screen height

    switch (direction) {
      case "left":
        setPosition({ x: -screenWidth * multiplier, y: position.y });
        break;
      case "right":
        setPosition({ x: screenWidth * multiplier, y: position.y });
        break;
      case "up":
        setPosition({ x: position.x, y: -screenHeight * multiplier });
        break;
    }
  };

  const resetCard = () => {
    setPosition({ x: 0, y: 0 });
    setIsAnimating(false);
  };

  const rotation = position.x / 20;
  const opacity = 1 - Math.abs(position.x) / 300;

  const cardStyle: React.CSSProperties = {
    transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
    opacity: Math.max(opacity, 0.5),
    transition: isDragging ? "none" : "all 0.3s ease-out",
    pointerEvents: isTop ? "auto" : "none",
  };

  return (
    <View
      ref={cardRef as any}
      className="swipeable-card"
      style={cardStyle}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Like indicator */}
      {position.x > 50 && (
        <View className="swipe-indicator like">LIKE</View>
      )}

      {/* Pass indicator */}
      {position.x < -50 && (
        <View className="swipe-indicator pass">PASS</View>
      )}

      {/* Super like indicator */}
      {position.y < -50 && (
        <View className="swipe-indicator super-like">SUPER LIKE</View>
      )}

      {children}
    </View>
  );
}
