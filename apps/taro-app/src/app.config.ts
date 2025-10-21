export default {
  pages: [
    "pages/discover/index",
    "pages/messages/index",
    "pages/profile/index",
    "pages/profile-detail/index",
    "pages/chat/index",
  ],
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "Tsinder",
    navigationBarTextStyle: "black",
  },
  tabBar: {
    color: "#9CA3AF",
    selectedColor: "#53237D",
    backgroundColor: "#ffffff",
    borderStyle: "white",
    list: [
      {
        pagePath: "pages/discover/index",
        text: "发现",
        iconPath: "assets/discover.png",
        selectedIconPath: "assets/discover-active.png",
      },
      {
        pagePath: "pages/messages/index",
        text: "消息",
        iconPath: "assets/messages.png",
        selectedIconPath: "assets/messages-active.png",
      },
      {
        pagePath: "pages/profile/index",
        text: "我的",
        iconPath: "assets/profile.png",
        selectedIconPath: "assets/profile-active.png",
      },
    ],
  },
};
