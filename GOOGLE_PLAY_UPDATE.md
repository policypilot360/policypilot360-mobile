# Google Play Store Update - Policy Pilot 360 Mobile
## December 4, 2026

---

## 🎯 Goal
Update mobile app v1.0.0 → v2.0.0 with latest web app features and push to Google Play Store

---

## 📊 Current Status
- **Current Version:** 1.0.0
- **Google Play Status:** ✅ APPROVED (live)
- **Last Update:** April 25, 2026 (8 months ago)
- **Bundle ID:** com.policypilot360.app
- **Platform:** Android (via EAS)

---

## 🔄 Web App Changes to Sync

### Critical Updates (Already in Mobile)
- ✅ Google OAuth login (already implemented)
- ✅ Email/password authentication (already implemented)
- ✅ Supabase integration (already configured)

### Nice-to-Have Updates (Best Effort)
- 📸 Logo/branding refresh (new airplane theme)
- 💳 Show subscription status in settings
- 🎨 UI polish and refinements

---

## ✅ Update Checklist

### Phase 1: Local Testing (1 day)

- [ ] **Pull latest code**
  ```bash
  cd /Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile
  npm install
  npx expo prebuild --clean
  ```

- [ ] **Test on Android emulator**
  ```bash
  npx expo start --android
  ```

- [ ] **Verify all features work:**
  - [ ] Email login
  - [ ] Google OAuth login
  - [ ] Dashboard loads
  - [ ] Can view contacts
  - [ ] Can view policies
  - [ ] Can view messages
  - [ ] Settings page loads
  - [ ] Logout works

- [ ] **Performance check:**
  - [ ] App launches in <3 seconds
  - [ ] No console errors
  - [ ] No warnings in Xcode/Android Studio

### Phase 2: Version Bump (30 minutes)

- [ ] **Update version in app.json:**
  ```json
  "version": "2.0.0"
  ```

- [ ] **Update Android version code:**
  ```json
  "android": {
    "versionCode": 3  // Was 2, now 3
  }
  ```

- [ ] **Update changelog:**
  - What's new: "Updated authentication, improved performance, bug fixes"

### Phase 3: Build for Google Play (30 minutes)

- [ ] **Build AAB (Android App Bundle):**
  ```bash
  cd /Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile
  eas build --platform android --non-interactive
  ```

  This will:
  - Clean build the app
  - Create Android App Bundle (.aab file)
  - Upload to EAS (Expo Application Services)
  - Show download link

- [ ] **Wait for build to complete** (~15-30 minutes)

### Phase 4: Upload to Google Play Console (1 hour)

**Prerequisites:**
- Google Play Console access: [Have you logged in recently?]
- Developer account: [Ready]

**Steps:**
1. Go to Google Play Console: https://play.google.com/console
2. Select "PolicyPilot360" app
3. Go to "Release" → "Internal testing" (or "Production")
4. Click "Create new release"
5. Upload the .aab file from EAS
6. Update version number to 2.0.0
7. Add release notes:
   ```
   Version 2.0.0 - Updates and improvements
   - Improved authentication
   - Better performance
   - Bug fixes and stability improvements
   ```
8. Review and submit for review

### Phase 5: Monitor Approval (2-4 hours)

- [ ] **Google Play review time:** Typically 2-4 hours
- [ ] **Check status regularly:**
  - Google Play Console → Release status
  - Look for "In review" → "Approved" → "Completed"
- [ ] **If approved:** Update goes live automatically
- [ ] **If rejected:** Review feedback and resubmit

---

## 🛠️ Technical Details

### Environment Variables
Check `.env` file is correct:
```env
EXPO_PUBLIC_API_URL=https://app.policypilot360.com
EXPO_PUBLIC_GOOGLE_CLIENT_ID=[your-google-client-id]
```

### No Database Changes Needed
- Mobile uses same Supabase backend
- No new tables or migrations
- All features sync automatically

### Key Files to Check
```
policypilot360-mobile/
├── app.json              ← Update version here
├── lib/store.ts          ← Authentication logic (unchanged)
├── app/(auth)/login.tsx  ← Login screen (working)
├── app/(auth)/signup.tsx ← Signup screen (working)
└── lib/supabase.ts       ← Supabase config (should work as-is)
```

---

## ⚠️ Potential Issues & Solutions

### Issue: Build fails with "EAS project not found"
**Solution:**
```bash
eas project id  # Verify project ID in app.json extra.eas
```

### Issue: "Invalid Google Client ID"
**Solution:**
- Verify EXPO_PUBLIC_GOOGLE_CLIENT_ID in .env
- Should match Google Cloud Console settings
- Check OAuth scopes: calendar, userinfo.email, userinfo.profile

### Issue: "Build timed out"
**Solution:**
```bash
eas build --platform android --non-interactive --wait=false
# Then check status later
eas build:list --limit 10
eas build:view [build-id]
```

### Issue: "App rejected for security reasons"
**Solution:**
- Google Play reviewers check privacy policy
- Ensure privacy policy is complete: https://policypilot360.com/privacy
- Ensure contact email is correct in app settings

---

## 📋 Google Play Console Checklist

Before submitting for review:

- [ ] Version number updated to 2.0.0
- [ ] Release notes/changelog updated
- [ ] App icon correct (new logo if updated)
- [ ] Screenshots current
- [ ] Privacy policy URL set
- [ ] Support email configured
- [ ] Permissions justified (Camera, Contacts, Biometric)
- [ ] Age rating: 4+
- [ ] No "debug" or "beta" labels

---

## 🔐 Security Checklist

- [ ] No API keys hardcoded (use .env)
- [ ] No test credentials in code
- [ ] Privacy policy up-to-date
- [ ] Terms of service linked
- [ ] OAuth tokens encrypted (Supabase handles this)
- [ ] No unnecessary permissions requested

---

## 📊 Expected Timeline

| Phase | Duration | Description |
|-------|----------|-------------|
| 1. Local Testing | 1 hour | Build, test, verify |
| 2. Version Bump | 15 min | Update version numbers |
| 3. Build EAS | 15-30 min | Create Android App Bundle |
| 4. Upload to Play | 15-30 min | Submit for review |
| 5. Review & Approval | 2-4 hours | Google Play review process |
| **TOTAL** | **~2-5 hours** | **Same day submission possible** |

---

## 🚀 Quick Start Commands

```bash
# Navigate to project
cd /Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile

# Install dependencies
npm install

# Test locally on Android emulator
npx expo start --android

# Update version in app.json
# (edit app.json version: "2.0.0")

# Build for Google Play
eas build --platform android --non-interactive

# Check build status
eas build:list --limit 5

# View specific build
eas build:view [build-id]
```

---

## ✅ Ready to Start?

**What's the status on these?**

1. Google Play Console access - Ready? (Yes/No)
2. Want me to build the app? (Yes/No)
3. Any features you want to test first? (Specific screens/flows?)

Once confirmed, I can:
- [ ] Run full local tests
- [ ] Bump version to 2.0.0
- [ ] Build Android App Bundle
- [ ] Provide download link
- [ ] Guide you through Google Play Console upload

**Let's do this!** 🚀📱
