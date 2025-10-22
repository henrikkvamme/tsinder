import { Image, View } from "@tarojs/components";
import React from "react";

import HeartIcon from "@/assets/icons/heart.svg";
import StarIcon from "@/assets/icons/star.svg";
import XIcon from "@/assets/icons/x.svg";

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
        <Image src={XIcon} className="icon-image" mode="aspectFit" />
      </View>

      <View className="action-btn super-like-btn" onClick={onSuperLike}>
        <Image src={StarIcon} className="icon-image" mode="aspectFit" />
      </View>

      <View className="action-btn like-btn" onClick={onLike}>
        <Image src={HeartIcon} className="icon-image" mode="aspectFit" />
      </View>
    </View>
  );
}
