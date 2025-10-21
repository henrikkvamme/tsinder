import { View } from "@tarojs/components";
import React from "react";

import "./index.scss";

interface ActionButtonsProps {
  onPass: () => void;
  onSuperLike: () => void;
  onLike: () => void;
}

export default function ActionButtons({
  onPass,
  onSuperLike,
  onLike,
}: ActionButtonsProps) {
  return (
    <View className="action-buttons">
      <View className="action-btn pass-btn" onClick={onPass}>
        <View className="icon">✕</View>
      </View>

      <View className="action-btn super-like-btn" onClick={onSuperLike}>
        <View className="icon">★</View>
      </View>

      <View className="action-btn like-btn" onClick={onLike}>
        <View className="icon">♥</View>
      </View>
    </View>
  );
}
