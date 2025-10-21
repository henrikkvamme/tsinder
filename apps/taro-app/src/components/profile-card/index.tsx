import { Image, View } from "@tarojs/components";
import React, { useState } from "react";

import type { User } from "@/types";

import "./index.scss";

interface ProfileCardProps {
  user: User;
  style?: React.CSSProperties;
  onTap?: () => void;
}

export default function ProfileCard({ user, style, onTap }: ProfileCardProps) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const age = user.age;

  console.log("Rendering ProfileCard for:", user.name);

  // Generate a color based on user ID for fallback
  const colors = ["#7B4AA3", "#53237D", "#9B59B6", "#8E44AD", "#6C3483"];
  const colorIndex = Number.parseInt(user.id, 10) % colors.length;
  const bgColor = colors[colorIndex];

  const handleCardTap = (e: any) => {
    const touch = e.detail || e.touches?.[0];
    if (!touch) return;

    // Get card width to determine left/right tap
    const cardWidth = 375; // approximate
    const tapX = touch.x || touch.pageX;

    // Left third = previous photo, right two-thirds = next photo
    if (tapX < cardWidth * 0.33) {
      // Previous photo
      setCurrentPhotoIndex((prev) =>
        prev > 0 ? prev - 1 : user.photos.length - 1,
      );
    }
    else {
      // Next photo
      setCurrentPhotoIndex((prev) =>
        prev < user.photos.length - 1 ? prev + 1 : 0,
      );
    }

    e.stopPropagation();
  };

  const currentPhoto = user.photos[currentPhotoIndex] || user.photos[0];

  return (
    <View className="profile-card" style={style} onTap={handleCardTap}>
      {/* Fallback colored background */}
      <View className="card-image-placeholder" style={{ backgroundColor: bgColor }}>
        <View className="placeholder-initial">{user.name.charAt(0)}</View>
      </View>
      <Image
        src={currentPhoto}
        className="card-image"
        mode="aspectFill"
        onError={(e) => console.log("Image load error:", e)}
        onLoad={() => console.log("Image loaded:", user.name)}
      />

      {/* Photo indicators */}
      {user.photos.length > 1 && (
        <View className="photo-indicators">
          {user.photos.map((_, index) => (
            <View
              key={index}
              className={`indicator ${index === currentPhotoIndex ? "active" : ""}`}
            />
          ))}
        </View>
      )}

      <View className="card-gradient" />
      <View className="card-info">
        <View className="card-name-age">
          <View className="name">{user.name}</View>
          <View className="age">{age}</View>
        </View>
        <View className="card-details">
          <View className="major">{user.major}</View>
          {user.distance !== undefined && (
            <View className="distance">{user.distance}km away</View>
          )}
        </View>
        {user.bio && <View className="bio">{user.bio}</View>}
        {user.interests.length > 0 && (
          <View className="interests">
            {user.interests.slice(0, 3).map((interest, index) => (
              <View key={index} className="interest-tag">
                {interest}
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
