export interface User {
  id: string;
  name: string;
  age: number;
  major: string;
  bio: string;
  interests: string[];
  photos: string[];
  distance?: number; // Distance in km
}

export interface Match {
  id: string;
  user: User;
  matchedAt: Date;
  lastMessage?: Message;
  unreadCount: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  sentAt: Date;
  read: boolean;
}

export interface SwipeAction {
  userId: string;
  action: "like" | "pass" | "superlike";
  timestamp: Date;
}

export interface UserPreferences {
  language: "zh-CN" | "en-US";
  ageRange: [number, number];
  maxDistance: number;
  showMe: "all" | "men" | "women";
}
