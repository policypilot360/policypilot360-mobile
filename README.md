# Policy Pilot 360 - Mobile App

The all-in-one CRM and business platform for insurance agents. **Now on mobile!**

🚀 Built with **React Native + Expo**  
📱 Available on **Google Play Store** (Apple App Store coming soon)  
🔗 Syncs with **Web App** at https://policypilot360.com

---

## 📊 Current Status

| Platform | Version | Status |
|----------|---------|--------|
| **Google Play Store** | 1.0.0 | ✅ Live |
| **Apple App Store** | - | 🔄 In Progress |
| **Web App** | 2.0.0 | ✅ Live |

**Current Mobile Version:** 1.0.0  
**Latest Mobile Version:** 2.0.0 (Ready for Google Play submission)

---

## 🎯 What's New in v2.0.0

- Improved authentication flows
- Better app performance
- Bug fixes and stability improvements
- Enhanced user experience
- Ready for Google Play Store submission

---

## 🌟 Features

✅ **Contact Management**
- Full CRM with clients, prospects, and recruits
- Click-to-call, text, or email any contact
- Search, filter, and organize your book of business
- Track lead sources and referrals

✅ **Policy Tracking**
- Monitor insurance policies and annuities
- Track carriers, face values, anniversary dates
- Get reminders for annual policy reviews
- Never miss a conversion deadline

✅ **Messaging & Communication**
- SMS conversations with full history
- AI-powered email inbox with smart replies
- Email and SMS templates
- Drip campaigns and email marketing

✅ **Scheduling & Events**
- Book client meetings with built-in scheduling
- Manage classes, webinars, and in-person events
- Track RSVPs and send reminders
- Zoom, Google Meet, and Teams integration

✅ **Team & Recruitment**
- Agent recruitment pipeline
- License and E&O policy tracking
- Training resources
- Team member management

✅ **Social Media**
- Schedule posts for Facebook, Instagram, LinkedIn
- AI-powered content generation
- Analytics and engagement tracking

✅ **Full Web App Sync**
- Changes on mobile sync to web and vice versa
- Same data, all platforms
- 24/7 access to your business

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Expo account: https://expo.dev

### Installation

```bash
# Clone the repository
git clone https://github.com/policypilot360/policypilot360-mobile.git
cd policypilot360-mobile

# Install dependencies
npm install

# Start development server
npx expo start

# Press 'a' for Android or 'i' for iOS
```

### Environment Variables

Create `.env` file (copy from `.env.example`):

```env
EXPO_PUBLIC_SUPABASE_URL=https://gwxdznwwwhvugbuhdwyy.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key_here
EXPO_PUBLIC_API_URL=https://app.policypilot360.com
```

---

## 🏗️ Project Structure

```
policypilot360-mobile/
├── app/                      # Expo Router navigation
│   ├── (auth)/              # Authentication screens
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/              # Main app screens
│   │   ├── index.tsx        # Dashboard
│   │   ├── contacts/        # Contact management
│   │   ├── policies/        # Policy tracking
│   │   ├── messages/        # Messaging
│   │   ├── bookings/        # Scheduling
│   │   └── more/            # Settings & more
│   └── index.tsx            # Root entry point
├── components/              # Reusable React components
├── lib/                     # Utilities & services
│   ├── store.ts            # Zustand state management
│   ├── supabase.ts         # Supabase client
│   ├── api.ts              # API service
│   └── ...
├── types/                  # TypeScript types
├── constants/              # App constants
├── assets/                 # Images, icons, fonts
├── app.json               # Expo configuration
├── eas.json              # EAS Build configuration
└── package.json          # Dependencies
```

---

## 📱 Building for Production

### Google Play Store (Android)

```bash
# Build Android App Bundle (AAB)
eas build --platform android --non-interactive

# Then upload to Google Play Console
# See: GOOGLE_PLAY_SUBMISSION.md
```

### Apple App Store (iOS)

```bash
# Build iOS app
eas build --platform ios --non-interactive

# Submit to App Store
eas submit --platform ios
```

---

## 📚 Documentation

- **[Google Play Update Guide](./GOOGLE_PLAY_UPDATE.md)** - Checklist and troubleshooting
- **[Google Play Submission Guide](./GOOGLE_PLAY_SUBMISSION.md)** - Step-by-step upload instructions
- **[Sync Plan](./SYNC_PLAN.md)** - Web app sync details and Apple roadmap
- **[Store Listings](./STORE_LISTINGS.md)** - App Store content (descriptions, keywords, etc.)

---

## 🔐 Authentication

The app uses **Supabase Auth** for secure authentication:

- ✅ Email/password login
- ✅ Google OAuth sign-in
- ✅ Automatic session management
- ✅ Secure token storage (expo-secure-store)

---

## 🌐 API Integration

The app connects to the **Policy Pilot 360 Web API** at `https://app.policypilot360.com`

**Key Endpoints:**
- `GET /api/user/me` - Get current user
- `GET /api/contacts` - List contacts
- `POST /api/contacts` - Create contact
- `GET /api/policies` - List policies
- `GET /api/inbox` - Email inbox
- And many more...

---

## 🎨 Design System

Built with **React Native** components and **Expo** best practices:

- Cross-platform iOS & Android
- Responsive layouts
- Native look & feel
- Accessibility support

---

## 🧪 Testing

```bash
# Start development server
npx expo start

# Test on Android emulator
npx expo start --android

# Test on iOS simulator
npx expo start --ios

# Test on physical device
# Scan QR code with Expo Go app
```

---

## 🐛 Troubleshooting

### Build fails: "EAS project not found"
```bash
eas project id  # Verify project ID in app.json
```

### App crashes on startup
```bash
npx expo doctor  # Check for issues
npm install      # Reinstall dependencies
npx expo prebuild --clean  # Clean rebuild
```

### "Cannot find Supabase credentials"
- Check `.env` file has all required variables
- Verify EXPO_PUBLIC_ prefix on keys

---

## 📊 Version History

| Version | Date | Changes |
|---------|------|---------|
| 2.0.0 | Dec 4, 2026 | Improved auth, performance, stability |
| 1.0.0 | Mar 27, 2026 | Initial release (Google Play) |

---

## 🔄 Contributing

**Main branches:**
- `main` - Production-ready code (deployed to app stores)
- `develop` - Development branch (testing)

**To contribute:**
1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and test
3. Commit: `git commit -m "✨ FEATURE: Description"`
4. Push: `git push origin feature/my-feature`
5. Create Pull Request

---

## 📄 License

Same as main project - See LICENSE in main repository

---

## 🎓 Resources

- **Expo Docs:** https://docs.expo.dev
- **React Native Docs:** https://reactnative.dev
- **Supabase Docs:** https://supabase.com/docs
- **Policy Pilot 360 Web:** https://policypilot360.com

---

## 📞 Support

**Issues or questions?**
- 📧 Email: support@policypilot360.com
- 🌐 Web: https://policypilot360.com
- 📱 App: https://play.google.com/store/apps/details?id=com.policypilot360.app

---

## 🚀 Roadmap

- ✅ v1.0.0 - Initial release (Google Play)
- ✅ v2.0.0 - Performance & auth improvements
- 🔄 Apple App Store - Submission in progress
- 🔮 Offline mode - Use app without internet
- 🔮 Push notifications - Stay connected
- 🔮 Dark mode - Eye-friendly theme

---

**Built by an insurance agent, for insurance agents.** ❤️

Stop losing leads. Start closing more business. 🚀
