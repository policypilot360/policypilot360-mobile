# Policy Pilot 360 Mobile - Web Sync Update Plan
## December 4, 2026

---

## 📊 Current Status

**Mobile App Version:** 1.0.0  
**Last Updated:** April 25, 2026  
**Google Play:** ✅ APPROVED  
**Apple App Store:** ❓ UNKNOWN STATUS  
**Repository:** `/Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile`

**Web App:** Updated through December 4, 2026 (8+ months of changes)

---

## 🔄 Major Web App Changes Since April 25

### Marketing & Branding
- ✅ Public marketing website at policypilot360.com
- ✅ Professional logo redesign (airplane theme, scaled 2x)
- ✅ Favicon (logo in browser tabs)
- ✅ Privacy Policy page
- ✅ Terms of Service page

### Authentication & Onboarding
- ✅ Google OAuth sign-up integration
- ✅ Improved signup flow with validation
- ✅ Welcome page (thank you page after signup)
- ✅ Better error messaging

### Billing & Subscription
- ✅ Stripe billing integration
- ✅ Monthly ($139/month) and Annual ($1,200/year) plans
- ✅ 14-day free trial (no credit card)
- ✅ Subscription status tracking
- ✅ Billing settings page

### Core Features
- ✅ AI Email Inbox (advanced features restored)
- ✅ Email auto-delete rules
- ✅ Database migrations completed
- ✅ Performance optimizations

### Infrastructure
- ✅ Two-domain setup (policypilot360.com + app.policypilot360.com)
- ✅ Vercel deployment optimized
- ✅ Build performance improved
- ✅ Security enhancements

---

## 📱 Mobile App Update Priorities

### HIGH PRIORITY (Critical for parity)
1. **Google OAuth Integration**
   - Update authentication to use Google sign-in like web app
   - Support automatic profile data import
   - Store plan selection (monthly/annual) during signup

2. **Subscription/Billing Screens**
   - Show subscription status in settings
   - Display current plan (monthly/annual)
   - Trial end date countdown
   - Upgrade/manage billing link to web portal

3. **Welcome Screen Redesign**
   - Update with new logo (airplane theme)
   - Show what's included in plan
   - Clearer feature overview
   - Better onboarding flow

4. **Updated Branding**
   - New logo in app icon and splash screen
   - Updated brand colors
   - Professional design refinement

### MEDIUM PRIORITY (Nice to have)
5. **Email Inbox Enhancements**
   - Show AI handling status per email
   - Better filtering/sorting
   - Auto-delete rules status

6. **Policy Tracking UI Update**
   - Cleaner policy list display
   - Better anniversary date reminders
   - Policy status visual indicators

### LOW PRIORITY (Nice to have)
7. **Performance Optimizations**
   - Code cleanup
   - Dependency updates
   - Security patches

---

## 🛠️ Implementation Steps

### Phase 1: Local Development (1-2 days)

1. **Update Dependencies**
   ```bash
   cd /Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile
   npm update
   ```

2. **Update Authentication**
   - Integrate Google OAuth for mobile (Expo-compatible)
   - Update API calls to match web app endpoints
   - Store subscription plan preference during signup

3. **Update UI Components**
   - Update logo/branding throughout app
   - Redesign welcome/onboarding screens
   - Add subscription status display

4. **Testing**
   - Test on iOS simulator/device
   - Test on Android emulator/device
   - Test all auth flows (email, Google OAuth)
   - Test offline functionality

### Phase 2: Version Bump & Prep (1 day)

5. **Bump Version**
   ```json
   "version": "2.0.0"  // Significant update
   ```

6. **Update Store Listings**
   - Google Play listing (if changes needed)
   - Apple App Store listing (if changes needed)
   - Update changelog/what's new

7. **Final Testing**
   - Full end-to-end testing
   - Device compatibility check
   - Performance profiling

### Phase 3: Google Play Update (1 day)

8. **Build & Submit**
   - Build AAB (Android App Bundle)
   ```bash
   eas build --platform android --non-interactive
   ```
   - Upload to Google Play Console
   - Update version and listing
   - Submit for review

9. **Monitor Review**
   - Typically approved within 2-4 hours
   - Check for rejections
   - Address any issues
   - Deploy when approved

### Phase 4: Apple App Store (1-2 days)

10. **Check Current Status**
    - Log into App Store Connect
    - Check if v1.0.0 is live or still pending review
    - Review feedback if rejected

11. **Build & Submit (if approved for v1.0.0)**
    - Build IPA for iOS
    ```bash
    eas build --platform ios --non-interactive
    ```
    - Upload to App Store Connect
    - Add TestFlight testers (optional)
    - Submit for review

12. **Monitor Review**
    - Typically reviewed within 24-48 hours
    - Check for rejections
    - Address any issues
    - Deploy when approved

---

## 🔧 Technical Details

### Key Files to Update

```
policypilot360-mobile/
├── app.json                    # Version bump to 2.0.0
├── app/
│   ├── (auth)/
│   │   ├── login.tsx           # Add Google OAuth button
│   │   ├── signup.tsx          # Match web signup flow
│   │   └── welcome.tsx         # New welcome screen
│   ├── (tabs)/
│   │   ├── settings.tsx        # Show subscription status
│   │   └── more.tsx            # Add upgrade/manage billing
│   └── ...other screens
├── components/
│   ├── AuthProvider.tsx        # Update with Google OAuth
│   ├── Logo.tsx                # Use new logo
│   └── ...other components
├── constants/
│   ├── Colors.ts              # Update brand colors if needed
│   └── ...other constants
└── assets/
    ├── images/icon.png        # Update with new logo
    ├── images/splash-icon.png # Update with new logo
    └── ...other assets
```

### Environment Variables Needed

```env
# .env
EXPO_PUBLIC_API_URL=https://app.policypilot360.com
EXPO_PUBLIC_STRIPE_PUBLIC_KEY=[from Vercel]
EXPO_PUBLIC_GOOGLE_CLIENT_ID=[from Google Cloud Console]
```

### Authentication Flow (Updated)

```
Current (Email):
1. User enters email/password
2. API validates credentials
3. Store JWT token
4. Redirect to dashboard

New (Google OAuth):
1. User taps "Sign in with Google"
2. Google OAuth popup
3. Store OAuth token + plan selection
4. Create account on backend
5. Redirect to Stripe checkout (web) or dashboard (mobile)
6. Redirect to dashboard
```

---

## 📋 App Store Submission Checklist

### Google Play Console
- [ ] Version bumped to 2.0.0
- [ ] Build uploaded (AAB format)
- [ ] Store listing reviewed and updated
- [ ] Changelog updated
- [ ] Screenshots updated (if UI changed)
- [ ] Privacy policy URL set
- [ ] Support email configured
- [ ] Review submitted

### Apple App Store Connect
- [ ] Version bumped to 2.0.0
- [ ] Build uploaded (IPA/TestFlight)
- [ ] Store listing reviewed and updated
- [ ] What's New section updated
- [ ] Screenshots updated (if UI changed)
- [ ] Privacy policy URL set
- [ ] Support email configured
- [ ] Age rating confirmed
- [ ] Review submitted

---

## 🔐 App Store Credentials Needed

**Google Play Console:**
- Login email: [?]
- Developer account access: [?]
- Bundle ID: com.policypilot360.app ✅

**Apple App Store Connect:**
- Apple ID email: [?]
- Developer account access: [?]
- Bundle ID: com.policypilot360.app ✅
- Team ID: [?]

---

## 📊 Expected Timeline

**Total Time Estimate:**
- Phase 1 (Development): 1-2 days
- Phase 2 (Testing/Prep): 1 day
- Phase 3 (Google Play): 1 day (2-4 hours review)
- Phase 4 (Apple App Store): 1-2 days (24-48 hours review)

**Total: 4-7 days from start to both app stores live**

---

## ✅ Next Steps

1. **Confirm priorities** - Which features are most important to update?
2. **Get credentials** - App Store/Google Play Console access
3. **Set up GitHub** - Push mobile repo to GitHub for version control
4. **Start development** - Begin Phase 1 implementation
5. **Test thoroughly** - Use emulators and physical devices
6. **Submit** - Follow submission checklists for each store

---

## 📞 Questions to Answer

1. What's your current Apple App Store submission status?
   - [ ] Still pending initial review
   - [ ] Approved and live
   - [ ] Rejected (why?)

2. Which features are most critical to update?
   - [ ] Google OAuth
   - [ ] Subscription status
   - [ ] Logo/branding
   - [ ] All of the above

3. Do you have GitHub set up?
   - [ ] Yes, link: [?]
   - [ ] No, should we create it?

4. App Store credentials available?
   - [ ] Google Play Console: Ready
   - [ ] Apple App Store Connect: Ready
   - [ ] Need to set up

---

**Ready to start? Let's sync this mobile app!** 🚀
