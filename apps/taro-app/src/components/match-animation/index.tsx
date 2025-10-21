import { Image, View } from "@tarojs/components";
import { Button } from "@nutui/nutui-react-taro";
import React from "react";
import { useTranslation } from "react-i18next";

import type { User } from "@/types";

import "./index.scss";

interface MatchAnimationProps {
  user: User;
  onClose: () => void;
  onSendMessage: () => void;
}

export default function MatchAnimation({
  user,
  onClose,
  onSendMessage,
}: MatchAnimationProps) {
  const { t } = useTranslation();

  return (
    <View className="match-animation">
      <View className="match-overlay" onClick={onClose} />
      <View className="match-content" onClick={(e) => e.stopPropagation()}>
        <View className="match-title">{t("discover.itsAMatch")}</View>
        <View className="match-subtitle">{t("discover.matchMessage")}</View>

        <View className="match-avatars">
          <Image
            src={user.photos[0]}
            className="match-avatar"
            mode="aspectFill"
          />
        </View>

        <View className="match-user-name">{user.name}</View>

        <View className="match-actions">
          <Button
            type="primary"
            className="send-message-btn"
            onClick={onSendMessage}
          >
            {t("discover.sendMessage")}
          </Button>
          <Button type="default" className="keep-swiping-btn" onClick={onClose}>
            {t("discover.keepSwiping")}
          </Button>
        </View>
      </View>
    </View>
  );
}
