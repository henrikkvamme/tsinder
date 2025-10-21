import type { Match } from "@/types";
import { mockProfiles } from "./mock-profiles";

// Generate mock matches from the first 4 profiles
export const mockMatches: Match[] = [
  {
    id: "m1",
    user: mockProfiles[0],
    matchedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    lastMessage: {
      id: "msg1",
      senderId: mockProfiles[0].id,
      receiverId: "current-user",
      content: "嗨！很高兴认识你 👋",
      sentAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      read: false,
    },
    unreadCount: 1,
  },
  {
    id: "m2",
    user: mockProfiles[2],
    matchedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    lastMessage: {
      id: "msg2",
      senderId: "current-user",
      receiverId: mockProfiles[2].id,
      content: "你也喜欢弹吉他吗？我们可以一起jam session！",
      sentAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      read: true,
    },
    unreadCount: 0,
  },
  {
    id: "m3",
    user: mockProfiles[5],
    matchedAt: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
    lastMessage: {
      id: "msg3",
      senderId: mockProfiles[5].id,
      receiverId: "current-user",
      content: "你去过哪些国家旅行？",
      sentAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
      read: false,
    },
    unreadCount: 2,
  },
  {
    id: "m4",
    user: mockProfiles[7],
    matchedAt: new Date(Date.now() - 72 * 60 * 60 * 1000), // 3 days ago
    unreadCount: 0,
  },
];

// Mock current user profile
export const mockCurrentUser = {
  id: "current-user",
  name: "我",
  age: 22,
  major: "未设置",
  bio: "点击编辑资料来完善你的信息",
  interests: [],
  photos: ["https://picsum.photos/seed/current/400/600"],
};
