import { View } from "@tarojs/components";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import ActionButtons from "@/components/action-buttons";
import ProfileCard from "@/components/profile-card";
import SwipeableCard from "@/components/swipeable-card";
import { mockProfiles } from "@/data/mock-profiles";

import "./index.scss";

export default function Discover() {
  const { t } = useTranslation();
  const [profiles] = useState(mockProfiles);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleSwipe = (action: "like" | "pass" | "superlike") => {
    console.log(`Swiped ${action} on ${profiles[currentIndex]?.name}`);

    // Move to next profile
    if (currentIndex < profiles.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePass = () => handleSwipe("pass");
  const handleLike = () => handleSwipe("like");
  const handleSuperLike = () => handleSwipe("superlike");

  const currentProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];
  const hasMore = currentIndex < profiles.length;

  // Debug logging
  console.log("Profiles length:", profiles.length);
  console.log("Current index:", currentIndex);
  console.log("Current profile:", currentProfile?.name);
  console.log("Has more:", hasMore);

  return (
    <View className="discover-page">
      {/* Header overlay */}
      <View className="discover-header">
        <View className="app-logo">{t("common.appName")}</View>
      </View>

      {/* Card area */}
      <View className="card-container">
        {!hasMore ? (
          <View className="empty-state">
            <View className="empty-icon">😊</View>
            <View className="empty-title">{t("discover.noMoreProfiles")}</View>
            <View className="empty-desc">
              {t("discover.noMoreProfilesDesc")}
            </View>
          </View>
        ) : (
          <View className="card-stack">
            {/* Show next card in background */}
            {nextProfile && (
              <View className="card-wrapper background-card" key={`bg-${nextProfile.id}`}>
                <ProfileCard user={nextProfile} />
              </View>
            )}

            {/* Current card (top, swipeable) */}
            {currentProfile && (
              <SwipeableCard
                key={currentProfile.id}
                onSwipeLeft={handlePass}
                onSwipeRight={handleLike}
                onSwipeUp={handleSuperLike}
                isTop={true}
              >
                <ProfileCard user={currentProfile} />
              </SwipeableCard>
            )}
          </View>
        )}

        {/* Action buttons overlay */}
        {hasMore && (
          <ActionButtons
            onPass={handlePass}
            onSuperLike={handleSuperLike}
            onLike={handleLike}
          />
        )}
      </View>
    </View>
  );
}
