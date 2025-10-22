# Tsinder Frontend Implementation Plan

Complete plan for building the WeChat mini program using Taro.js + React + NutUI.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Phase 1: Foundation Setup](#phase-1-foundation-setup)
3. [Phase 2: Authentication & Profile](#phase-2-authentication--profile)
4. [Phase 3: Discovery & Swiping](#phase-3-discovery--swiping)
5. [Phase 4: Matches & Messaging](#phase-4-matches--messaging)
6. [Phase 5: Polish & Testing](#phase-5-polish--testing)
7. [API Integration Guide](#api-integration-guide)
8. [Component Library](#component-library)
9. [State Management](#state-management)
10. [Navigation Structure](#navigation-structure)

---

## Architecture Overview

### Tech Stack

- **Framework**: Taro.js 4.1.7 (React 18)
- **UI Library**: NutUI React Taro
- **API Client**: @hey-api/openapi-ts (auto-generated)
- **State Management**: Zustand (lightweight, WeChat-compatible)
- **Styling**: Sass/SCSS with Taro design tokens
- **Type Safety**: Full TypeScript with API-generated types

### Key Design Principles

1. **WeChat Mini Program First** - Optimize for mini program constraints
2. **Offline-First Where Possible** - Cache profiles, messages
3. **Performance** - Lazy loading, pagination, image optimization
4. **Type Safety** - Leverage auto-generated API types
5. **Reusable Components** - Build component library

---

## Phase 1: Foundation Setup

### 1.1 Generate API Client

**Goal**: Create type-safe API client from OpenAPI spec

```bash
# Ensure API is running
cd apps/api && pnpm dev

# Generate client (in new terminal)
cd packages/api-client
pnpm codegen
```

**Verification**: Check that `packages/api-client/src/generated/` contains TypeScript types and client functions.

### 1.2 Configure API Base URL

**File**: `apps/taro-app/src/config/api.ts`

```typescript
export const API_CONFIG = {
  // Development: use local network IP (accessible from WeChat DevTools)
  baseUrl: process.env.NODE_ENV === 'production'
    ? 'https://api.tsinder.com'
    : 'http://localhost:9999',

  // Timeout for requests
  timeout: 10000,
};
```

### 1.3 Setup API Client Wrapper

**File**: `apps/taro-app/src/services/api.ts`

```typescript
import { client } from '@tsinder/api-client';
import Taro from '@tarojs/taro';
import { API_CONFIG } from '@/config/api';

// Configure base URL
client.setConfig({
  baseUrl: API_CONFIG.baseUrl,
});

// Add request interceptor for auth token
client.interceptors.request.use((config) => {
  const token = Taro.getStorageSync('auth_token');
  if (token) {
    config.headers = {
      ...config.headers,
      'Authorization': `Bearer ${token}`,
    };
  }
  return config;
});

// Add response interceptor for error handling
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.status === 401) {
      // Token expired, redirect to login
      Taro.removeStorageSync('auth_token');
      Taro.reLaunch({ url: '/pages/auth/login' });
    }
    return Promise.reject(error);
  }
);

export { client };
```

### 1.4 Setup Zustand Store

**File**: `apps/taro-app/src/store/index.ts`

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Taro from '@tarojs/taro';

// Taro storage adapter for Zustand
const taroStorage = {
  getItem: (name: string) => {
    return Taro.getStorageSync(name) || null;
  },
  setItem: (name: string, value: string) => {
    Taro.setStorageSync(name, value);
  },
  removeItem: (name: string) => {
    Taro.removeStorageSync(name);
  },
};

interface User {
  id: string;
  name: string;
  age: number;
  photos: string[];
  bio: string;
  profileComplete: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => {
        Taro.setStorageSync('auth_token', token);
        set({ user, token, isAuthenticated: true });
      },
      clearAuth: () => {
        Taro.removeStorageSync('auth_token');
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => taroStorage),
    }
  )
);
```

### 1.5 Create Navigation Config

**File**: `apps/taro-app/src/app.config.ts`

```typescript
export default defineAppConfig({
  pages: [
    'pages/auth/login',
    'pages/discover/index',
    'pages/matches/index',
    'pages/messages/index',
    'pages/profile/index',
    'pages/profile/edit',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FF6B6B',
    navigationBarTitleText: 'Tsinder',
    navigationBarTextStyle: 'white',
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#FF6B6B',
    backgroundColor: '#FFFFFF',
    list: [
      {
        pagePath: 'pages/discover/index',
        text: '发现',
        iconPath: 'assets/icons/discover.png',
        selectedIconPath: 'assets/icons/discover-active.png',
      },
      {
        pagePath: 'pages/matches/index',
        text: '匹配',
        iconPath: 'assets/icons/matches.png',
        selectedIconPath: 'assets/icons/matches-active.png',
      },
      {
        pagePath: 'pages/messages/index',
        text: '消息',
        iconPath: 'assets/icons/messages.png',
        selectedIconPath: 'assets/icons/messages-active.png',
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: 'assets/icons/profile.png',
        selectedIconPath: 'assets/icons/profile-active.png',
      },
    ],
  },
});
```

---

## Phase 2: Authentication & Profile

### 2.1 WeChat Login Flow

**File**: `apps/taro-app/src/pages/auth/login.tsx`

```typescript
import { View, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { client } from '@/services/api';
import { useAuthStore } from '@/store';

export default function Login() {
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleWeChatLogin = async () => {
    try {
      Taro.showLoading({ title: '登录中...' });

      // Step 1: Get WeChat code
      const { code } = await Taro.login();

      // Step 2: Call backend login API
      const response = await client.login({
        body: {
          code,
          // For first-time users, will need to collect userInfo
          // See handleFirstTimeLogin() below
        },
      });

      // Step 3: Save auth data
      setAuth(response.data.user, response.data.token);

      // Step 4: Navigate based on profile completion
      if (response.data.user.profileComplete) {
        Taro.switchTab({ url: '/pages/discover/index' });
      } else {
        Taro.redirectTo({ url: '/pages/profile/edit' });
      }
    } catch (error) {
      Taro.showToast({
        title: error.message || '登录失败',
        icon: 'none',
      });
    } finally {
      Taro.hideLoading();
    }
  };

  return (
    <View className="login-container">
      <View className="logo">Tsinder</View>
      <View className="tagline">清华学子的专属交友平台</View>
      <Button onClick={handleWeChatLogin}>
        微信登录
      </Button>
    </View>
  );
}
```

### 2.2 Profile Setup/Edit

**File**: `apps/taro-app/src/pages/profile/edit.tsx`

```typescript
import { View, Form, Input, Textarea, Picker } from '@tarojs/components';
import { Button, ImageUploader } from '@nutui/nutui-react-taro';
import { useState } from 'react';
import Taro from '@tarojs/taro';
import { client } from '@/services/api';
import { useAuthStore } from '@/store';

export default function ProfileEdit() {
  const user = useAuthStore((state) => state.user);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    interests: user?.interests || [],
    showMe: user?.showMe || 'all',
  });
  const [photos, setPhotos] = useState(user?.photos || []);

  const handlePhotoUpload = async (file) => {
    try {
      // Upload to cloud storage (Tencent COS, Cloudinary, etc.)
      const url = await uploadToCloud(file);

      // Add photo via API
      await client.addPhoto({
        body: { url },
      });

      setPhotos([...photos, url]);
    } catch (error) {
      Taro.showToast({ title: '上传失败', icon: 'none' });
    }
  };

  const handleSave = async () => {
    try {
      await client.updateProfile({
        body: formData,
      });

      Taro.showToast({ title: '保存成功', icon: 'success' });
      Taro.navigateBack();
    } catch (error) {
      Taro.showToast({ title: '保存失败', icon: 'none' });
    }
  };

  return (
    <View className="profile-edit">
      <Form>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.detail.value })}
          placeholder="姓名"
        />

        <Textarea
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.detail.value })}
          placeholder="个人简介 (至少20字)"
          maxlength={500}
        />

        <ImageUploader
          value={photos}
          onChange={setPhotos}
          onUpload={handlePhotoUpload}
          maximum={6}
        />

        <Picker
          mode="selector"
          range={['all', 'men', 'women']}
          rangeKey="label"
          value={formData.showMe}
          onChange={(e) => setFormData({ ...formData, showMe: e.detail.value })}
        >
          我想看：{formData.showMe}
        </Picker>

        <Button onClick={handleSave}>保存</Button>
      </Form>
    </View>
  );
}
```

---

## Phase 3: Discovery & Swiping

### 3.1 Card Stack Component

**File**: `apps/taro-app/src/components/CardStack/index.tsx`

```typescript
import { View, Image } from '@tarojs/components';
import { useGesture } from '@use-gesture/react';
import { useState, useEffect } from 'react';
import { animated, useSpring } from '@react-spring/web';
import Taro from '@tarojs/taro';
import { client } from '@/services/api';

interface Profile {
  id: string;
  name: string;
  age: number;
  photos: string[];
  bio: string;
  major: string;
  department: string;
}

export default function CardStack() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const response = await client.getProfiles({ query: { limit: 10 } });
      setProfiles(response.data);
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    }
  };

  const handleSwipe = async (action: 'like' | 'pass') => {
    const profile = profiles[currentIndex];

    try {
      const response = await client.swipe({
        body: {
          targetUserId: profile.id,
          action,
        },
      });

      if (response.data.isMatch) {
        // Show match modal
        Taro.showModal({
          title: '配对成功！',
          content: `你和 ${profile.name} 互相喜欢`,
          confirmText: '发消息',
          success: (res) => {
            if (res.confirm) {
              Taro.navigateTo({
                url: `/pages/messages/chat?matchId=${response.data.match.id}`,
              });
            }
          },
        });
      }

      setCurrentIndex(currentIndex + 1);

      // Preload more profiles when running low
      if (currentIndex >= profiles.length - 3) {
        loadProfiles();
      }
    } catch (error) {
      Taro.showToast({ title: '操作失败', icon: 'none' });
    }
  };

  const currentProfile = profiles[currentIndex];

  if (!currentProfile) {
    return <View>没有更多用户了</View>;
  }

  return (
    <View className="card-stack">
      <View className="card">
        <Image src={currentProfile.photos[0]} mode="aspectFill" />

        <View className="card-info">
          <View className="name-age">
            {currentProfile.name}, {currentProfile.age}
          </View>
          <View className="details">
            {currentProfile.department} · {currentProfile.major}
          </View>
          <View className="bio">{currentProfile.bio}</View>
        </View>
      </View>

      <View className="actions">
        <Button onClick={() => handleSwipe('pass')} className="pass">
          ✕
        </Button>
        <Button onClick={() => handleSwipe('like')} className="like">
          ♥
        </Button>
      </View>
    </View>
  );
}
```

### 3.2 Discovery Page

**File**: `apps/taro-app/src/pages/discover/index.tsx`

```typescript
import { View } from '@tarojs/components';
import CardStack from '@/components/CardStack';

export default function Discover() {
  return (
    <View className="discover-page">
      <CardStack />
    </View>
  );
}
```

---

## Phase 4: Matches & Messaging

### 4.1 Matches List

**File**: `apps/taro-app/src/pages/matches/index.tsx`

```typescript
import { View, ScrollView, Image } from '@tarojs/components';
import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { client } from '@/services/api';

export default function Matches() {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const response = await client.getMatches();
      setMatches(response.data.items);
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    }
  };

  const goToChat = (matchId: string) => {
    Taro.navigateTo({
      url: `/pages/messages/chat?matchId=${matchId}`,
    });
  };

  return (
    <ScrollView className="matches-page">
      {matches.map((match) => (
        <View
          key={match.id}
          className="match-item"
          onClick={() => goToChat(match.id)}
        >
          <Image
            src={match.otherUser.photos[0]}
            className="avatar"
          />
          <View className="info">
            <View className="name">{match.otherUser.name}</View>
            {match.lastMessage && (
              <View className="last-message">
                {match.lastMessage.content}
              </View>
            )}
          </View>
          <View className="time">
            {formatTime(match.lastMessage?.createdAt || match.createdAt)}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
```

### 4.2 Chat Interface

**File**: `apps/taro-app/src/pages/messages/chat.tsx`

```typescript
import { View, ScrollView, Input, Button } from '@tarojs/components';
import { useState, useEffect, useRef } from 'react';
import Taro, { useRouter } from '@tarojs/taro';
import { client } from '@/services/api';
import { useAuthStore } from '@/store';

export default function Chat() {
  const router = useRouter();
  const { matchId } = router.params;
  const currentUser = useAuthStore((state) => state.user);

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadMessages();
    markAsRead();

    // Poll for new messages (or use WebSocket in future)
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadMessages = async () => {
    try {
      const response = await client.getMessages({
        path: { matchId },
        query: { limit: 50 },
      });
      setMessages(response.data.messages.reverse());
      scrollToBottom();
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const markAsRead = async () => {
    try {
      await client.markMessagesRead({
        path: { matchId },
      });
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    try {
      await client.sendMessage({
        path: { matchId },
        body: { content: inputValue.trim() },
      });

      setInputValue('');
      loadMessages();
    } catch (error) {
      Taro.showToast({ title: '发送失败', icon: 'none' });
    }
  };

  const scrollToBottom = () => {
    // Taro scroll-view scroll to bottom logic
  };

  return (
    <View className="chat-page">
      <ScrollView
        ref={scrollViewRef}
        scrollY
        scrollIntoView="bottom"
        className="messages-container"
      >
        {messages.map((msg) => (
          <View
            key={msg.id}
            className={`message ${msg.senderId === currentUser?.id ? 'mine' : 'theirs'}`}
          >
            <View className="bubble">{msg.content}</View>
            <View className="time">
              {formatTime(msg.createdAt)}
            </View>
          </View>
        ))}
        <View id="bottom" />
      </ScrollView>

      <View className="input-bar">
        <Input
          value={inputValue}
          onInput={(e) => setInputValue(e.detail.value)}
          placeholder="输入消息..."
          className="message-input"
        />
        <Button onClick={sendMessage} size="mini">
          发送
        </Button>
      </View>
    </View>
  );
}
```

---

## Phase 5: Polish & Testing

### 5.1 Error Handling

**File**: `apps/taro-app/src/utils/errorHandler.ts`

```typescript
import Taro from '@tarojs/taro';

export function handleApiError(error: any) {
  if (error.status === 401) {
    Taro.showToast({
      title: '请先登录',
      icon: 'none',
    });
    Taro.reLaunch({ url: '/pages/auth/login' });
  } else if (error.status === 403) {
    Taro.showToast({
      title: '没有权限',
      icon: 'none',
    });
  } else if (error.status === 404) {
    Taro.showToast({
      title: '资源不存在',
      icon: 'none',
    });
  } else {
    Taro.showToast({
      title: error.message || '操作失败',
      icon: 'none',
    });
  }
}
```

### 5.2 Loading States

Use NutUI's built-in loading components:

```typescript
import { Loading } from '@nutui/nutui-react-taro';

<Loading type="spinner" />
```

### 5.3 Image Optimization

```typescript
// Use Taro's image lazy loading
<Image
  src={url}
  mode="aspectFill"
  lazyLoad
  webp
/>
```

---

## API Integration Guide

### Using Auto-Generated Client

```typescript
import { client } from '@/services/api';

// All API calls are type-safe!

// Authentication
const loginResponse = await client.login({ body: { code: '...' } });

// Profiles
const myProfile = await client.getMyProfile();
await client.updateProfile({ body: { bio: '...' } });

// Discovery
const profiles = await client.getProfiles({ query: { limit: 20 } });
await client.swipe({ body: { targetUserId: '...', action: 'like' } });

// Matches
const matches = await client.getMatches();
await client.deleteMatch({ path: { id: '...' } });

// Messages
const messages = await client.getMessages({
  path: { matchId: '...' },
  query: { limit: 50 },
});
await client.sendMessage({
  path: { matchId: '...' },
  body: { content: 'Hello!' },
});
```

---

## Component Library

Build reusable components:

### Card Component
- `ProfileCard` - Display profile info
- `SwipeCard` - Swipeable card with animations

### UI Components
- `Avatar` - User avatar with fallback
- `Badge` - Notification badges
- `EmptyState` - No data states
- `LoadingSpinner` - Loading indicators

### Form Components
- `PhotoUploader` - Multi-photo upload
- `InterestPicker` - Tag-based interest selector
- `GenderPicker` - Gender preference selector

---

## State Management

### Stores to Create

```typescript
// auth.store.ts - User authentication
// profile.store.ts - Current user profile
// discovery.store.ts - Discovery state (current card index, etc.)
// matches.store.ts - Matches list cache
// messages.store.ts - Messages cache per match
```

---

## Navigation Structure

```
TabBar (4 tabs)
├── Discover (发现)
│   └── Profile Detail Modal
│
├── Matches (匹配)
│   └── → Chat Page
│
├── Messages (消息)
│   └── → Chat Page
│
└── Profile (我的)
    ├── → Edit Profile
    ├── → Settings
    └── → About
```

---

## Development Workflow

### Step-by-Step Process

1. **Generate API Client**
   ```bash
   pnpm --filter @tsinder/api-client codegen
   ```

2. **Start Development**
   ```bash
   pnpm dev  # Starts both API and mini program
   ```

3. **Open in WeChat DevTools**
   - Import `apps/taro-app/dist/`
   - Test in simulator or real device

4. **Iterate**
   - Make changes to `apps/taro-app/src/`
   - Auto-rebuild and hot-reload

### Testing Checklist

- [ ] WeChat login flow
- [ ] Profile completion
- [ ] Swipe cards (like/pass)
- [ ] Match detection
- [ ] Chat functionality
- [ ] Photo upload
- [ ] Network error handling
- [ ] Token expiration handling

---

## Performance Optimization

1. **Image Loading**
   - Use `lazyLoad` attribute
   - Compress images before upload
   - Use CDN for profile photos

2. **Pagination**
   - Load profiles in batches (10-20)
   - Implement cursor-based pagination for messages
   - Preload next batch when user is near end

3. **Caching**
   - Cache profile cards in Zustand
   - Cache match list locally
   - Cache recent messages per conversation

4. **Request Optimization**
   - Debounce search/filter inputs
   - Use `Promise.all()` for parallel requests
   - Implement request deduplication

---

## Next Steps

1. ✅ Generate API client
2. ✅ Setup authentication flow
3. ✅ Build discovery/swiping UI
4. ✅ Implement matches list
5. ✅ Create chat interface
6. ⬜ Add photo upload
7. ⬜ Polish UI/UX
8. ⬜ Test on real device
9. ⬜ Submit to WeChat for review

---

## Resources

- **Taro Docs**: https://docs.taro.zone/
- **NutUI Components**: https://nutui.jd.com/taro/react/
- **WeChat Mini Program Docs**: https://developers.weixin.qq.com/miniprogram/dev/
- **API Documentation**: http://localhost:9999/reference
