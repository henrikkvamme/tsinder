import { Swiper, SwiperItem, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { Button } from "@nutui/nutui-react-taro";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { User } from "@/types";

import "./index.scss";

export default function ProfileDetail() {
  const { t } = useTranslation();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  // Get user data from router params (in real app)
  // For now, using mock data
  const user: User = {
    id: "1",
    name: "李晓薇",
    age: 22,
    major: "计算机科学与技术",
    bio: "热爱编程，喜欢探索新技术。周末喜欢在清华园散步，偶尔打羽毛球。希望找到一个志同道合的人，一起分享生活的美好时刻。",
    interests: ["编程", "羽毛球", "阅读", "旅行", "咖啡", "音乐"],
    photos: [
      "https://picsum.photos/seed/11/400/600",
      "https://picsum.photos/seed/12/400/600",
      "https://picsum.photos/seed/13/400/600",
    ],
    distance: 0.5,
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  const handleLike = () => {
    Taro.showToast({
      title: t("discover.like"),
      icon: "success",
      duration: 1500,
    });
    setTimeout(() => {
      Taro.navigateBack();
    }, 1500);
  };

  const handlePass = () => {
    Taro.navigateBack();
  };

  const handleSwiperChange = (e: any) => {
    setCurrentPhotoIndex(e.detail.current);
  };

  return (
    <View className="profile-detail-page">
      {/* Photo Carousel */}
      <View className="photo-carousel">
        <Swiper
          className="swiper"
          indicatorDots={false}
          onChange={handleSwiperChange}
          circular
        >
          {user.photos.map((photo, index) => (
            <SwiperItem key={index}>
              <View
                className="photo-item"
                style={{
                  backgroundImage: `url(${photo})`,
                  backgroundColor: "#7B4AA3",
                }}
              >
                <View className="photo-fallback">{user.name.charAt(0)}</View>
              </View>
            </SwiperItem>
          ))}
        </Swiper>

        {/* Photo indicators */}
        <View className="photo-indicators">
          {user.photos.map((_, index) => (
            <View
              key={index}
              className={`indicator ${index === currentPhotoIndex ? "active" : ""}`}
            />
          ))}
        </View>

        {/* Back button */}
        <View className="back-button" onClick={handleBack}>
          <View className="back-icon">‹</View>
        </View>
      </View>

      {/* Profile Info */}
      <View className="profile-info-container">
        <View className="profile-header">
          <View className="name-age">
            <View className="name">{user.name}</View>
            <View className="age">{user.age}</View>
          </View>
          {user.distance !== undefined && (
            <View className="distance">{user.distance}km away</View>
          )}
        </View>

        <View className="profile-section">
          <View className="section-title">{t("profile.major")}</View>
          <View className="section-content">{user.major}</View>
        </View>

        {user.bio && (
          <View className="profile-section">
            <View className="section-title">{t("profile.bio")}</View>
            <View className="section-content bio-text">{user.bio}</View>
          </View>
        )}

        {user.interests.length > 0 && (
          <View className="profile-section">
            <View className="section-title">{t("profile.interests")}</View>
            <View className="interests-grid">
              {user.interests.map((interest, index) => (
                <View key={index} className="interest-badge">
                  {interest}
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View className="action-buttons-fixed">
        <Button
          type="default"
          className="action-btn pass-btn-large"
          onClick={handlePass}
        >
          <View className="btn-icon">✕</View>
        </Button>
        <Button
          type="primary"
          className="action-btn like-btn-large"
          onClick={handleLike}
        >
          <View className="btn-icon">♥</View>
        </Button>
      </View>
    </View>
  );
}
