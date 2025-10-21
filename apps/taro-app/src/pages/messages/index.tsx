import { Image, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useTranslation } from "react-i18next";

import { mockMatches } from "@/data/mock-matches";

import "./index.scss";

export default function Messages() {
  const { t } = useTranslation();

  const handleMatchClick = (matchId: string) => {
    Taro.navigateTo({
      url: `/pages/chat/index?matchId=${matchId}`,
    });
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return t("messages.justNow") || "刚刚";
    if (hours < 24) return `${hours}${t("messages.hoursAgo") || "小时前"}`;
    if (days < 7) return `${days}${t("messages.daysAgo") || "天前"}`;
    return date.toLocaleDateString();
  };

  return (
    <View className="messages-page">
      <View className="messages-header">
        <View className="title">{t("messages.title")}</View>
      </View>

      <View className="messages-content">
        {mockMatches.length === 0 ? (
          <View className="empty-state">
            <View className="empty-icon">💬</View>
            <View className="empty-title">{t("messages.noMatches")}</View>
            <View className="empty-desc">{t("messages.noMatchesDesc")}</View>
          </View>
        ) : (
          <View className="matches-list">
            {mockMatches.map((match) => (
              <View
                key={match.id}
                className="match-item"
                onClick={() => handleMatchClick(match.id)}
              >
                <View className="avatar-container">
                  <Image
                    src={match.user.photos[0]}
                    className="avatar"
                    mode="aspectFill"
                  />
                  {match.unreadCount > 0 && (
                    <View className="unread-badge">{match.unreadCount}</View>
                  )}
                </View>

                <View className="match-info">
                  <View className="top-row">
                    <View className="name">{match.user.name}</View>
                    {match.lastMessage && (
                      <View className="time">
                        {formatTime(match.lastMessage.sentAt)}
                      </View>
                    )}
                  </View>

                  <View className="message-preview">
                    {match.lastMessage ? (
                      <View
                        className={`message-text ${match.unreadCount > 0 ? "unread" : ""}`}
                      >
                        {match.lastMessage.content}
                      </View>
                    ) : (
                      <View className="new-match-text">
                        {t("messages.newMatch")} 💜
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
