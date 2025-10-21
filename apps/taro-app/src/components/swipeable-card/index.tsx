import { View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import React, { useEffect, useRef, useState } from "react";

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
  const [screenWidth, setScreenWidth] = useState(375);

  useEffect(() => {
    // Get actual screen width
    Taro.getSystemInfo({
      success: (res) => {
        setScreenWidth(res.windowWidth);
      },
    });
  }, []);

  const handleTouchStart = (e: any) => {
    if (!isTop || isAnimating) return;
    e.stopPropagation();

    const touch = e.touches[0];
    setStartPos({ x: touch.pageX, y: touch.pageY });
    setIsDragging(true);
  };

  const handleTouchMove = (e: any) => {
    if (!isDragging || !isTop || isAnimating) return;
    e.stopPropagation();

    const touch = e.touches[0];
    const deltaX = touch.pageX - startPos.x;
    const deltaY = touch.pageY - startPos.y;

    setPosition({ x: deltaX, y: deltaY });
  };

  const handleTouchEnd = (e: any) => {
    if (!isDragging || !isTop) return;
    e.stopPropagation();

    setIsDragging(false);

    const swipeThreshold = 80;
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
          }, 250);
        }
        else {
          // Swipe left (pass)
          animateSwipe("left");
          setTimeout(() => {
            onSwipeLeft?.();
            resetCard();
          }, 250);
        }
      }
      else {
        // Vertical swipe (super like)
        if (position.y < 0) {
          animateSwipe("up");
          setTimeout(() => {
            onSwipeUp?.();
            resetCard();
          }, 250);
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
    switch (direction) {
      case "left":
        setPosition({ x: -screenWidth * multiplier, y: position.y });
        break;
      case "right":
        setPosition({ x: screenWidth * multiplier, y: position.y });
        break;
      case "up":
        setPosition({ x: position.x, y: -800 });
        break;
    }
  };

  const resetCard = () => {
    setPosition({ x: 0, y: 0 });
    setIsDragging(false);
    setTimeout(() => {
      setIsAnimating(false);
    }, 100);
  };

  const rotation = position.x / 20;
  const opacity = isDragging ? Math.max(1 - Math.abs(position.x) / 400, 0.6) : 1;

  const cardStyle: React.CSSProperties = {
    transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
    opacity,
    transition: isDragging ? "none" : "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
  };

  return (
    <View
      className="swipeable-card"
      style={cardStyle}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      catchMove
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
