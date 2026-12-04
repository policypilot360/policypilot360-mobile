# Google Play Console - v2.0.0 Submission Guide
## December 4, 2026

---

## ✅ Version Already Bumped!
- ✅ app.json: 1.0.0 → 2.0.0
- ✅ Android versionCode: 2 → 3
- ✅ Git commit: ae1028d

---

## 🎯 Next: Build Android App Bundle (AAB)

### **On Your Local Machine:**

**Prerequisites:**
- Node.js and npm installed
- EAS CLI installed: `npm install -g eas-cli`
- Logged into EAS: `eas login`
- In project directory: `/Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile`

### **Build Command:**

```bash
cd /Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile

# Build Android App Bundle (AAB) for Google Play
eas build --platform android --non-interactive

# This will:
# 1. Run clean build
# 2. Create Android App Bundle (.aab)
# 3. Upload to EAS servers
# 4. Show download link
# 5. Take ~15-30 minutes
```

**What to expect:**
- Output will show: "Build complete! 🎉"
- Link to download .aab file
- Save this link - you'll need it for Play Console upload

---

## 📱 Upload to Google Play Console

### **Step 1: Access Google Play Console**

1. Go to: https://play.google.com/console
2. Log in with your developer account
3. Select "PolicyPilot360" app

### **Step 2: Create New Release**

**Left sidebar → "Release" section:**

1. Click **"Testing"** or **"Production"** 
   - For safety, start with "Internal testing"
   - Then promote to "Production" after verification
   
2. Click **"Create new release"**

### **Step 3: Upload Build**

**In the release form:**

1. **Upload .aab file:**
   - Click "Upload .aab file"
   - Select the file from EAS (or download link)
   - Wait for upload to complete
   - Should show: "Build 2.0.0 uploaded successfully"

2. **Version details:**
   - Should auto-populate: v2.0.0
   - Verify Android version code: 3

### **Step 4: Add Release Notes**

**Release notes field (required):**

```
Version 2.0.0 - Updates and improvements

• Improved authentication flows
• Better app performance
• Bug fixes and stability improvements
• Enhanced user experience
```

### **Step 5: Review Changes**

Before submitting:
- [ ] Version is 2.0.0
- [ ] Release notes are present
- [ ] Privacy policy URL is set (should be https://policypilot360.com/privacy)
- [ ] Support email is configured
- [ ] All required fields are filled

### **Step 6: Submit for Review**

1. Click **"Review release"**
2. Check all details one more time
3. Click **"Start rollout to Production"** (or Internal Testing first)
4. Confirm submission

**Google Play will:**
- Run automated checks (~30 min - 2 hours)
- Review manually (~1-3 hours after automated checks)
- Send email approval/rejection

---

## ⏱️ Timeline After Submission

| Time | Status |
|------|--------|
| 0-30 min | In review (automated checks) |
| 30 min - 2 hours | Awaiting manual review |
| 2-4 hours | Approved ✅ or Rejected ❌ |

**Total typical time: 2-4 hours**

---

## 📊 Monitoring Status

**In Google Play Console:**
1. Go to your app
2. Click **"Release"** → **"Production"** (or Internal Testing)
3. Look at "Release status":
   - 🔵 "In review" = Being reviewed
   - 🟢 "Approved" = Ready to roll out
   - 🔴 "Rejected" = Issues to fix

**Approval email:**
- Google Play sends email when decision is made
- Check spam folder if you don't see it

---

## ✅ If Approved

**Your app will:**
1. Auto-update for existing users
2. Be available as v2.0.0 for new installs
3. Show in Google Play Store immediately

**Users will see:**
- Update notification in Play Store
- "Update available" on their app
- After updating: v2.0.0 running

---

## ❌ If Rejected

**Common reasons & fixes:**

### Issue: "App violates privacy policy"
- Check privacy policy is complete
- Ensure it covers: data collection, permissions usage
- Link: https://policypilot360.com/privacy

### Issue: "Missing app signing key"
- EAS handles this automatically
- Shouldn't be an issue if EAS build successful

### Issue: "Excessive permissions"
- App requests: Camera, Contacts, Biometric
- These are justified (scanning, contacts import, security)
- Google usually approves

### Issue: "Crashes on startup"
- Shouldn't happen (working in emulator before submission)
- Resubmit after checking for issues

**To resubmit after rejection:**
1. Fix issues mentioned in rejection email
2. Build new AAB: `eas build --platform android`
3. Create new release in Play Console
4. Upload new .aab
5. Resubmit with explanation of fixes

---

## 🎉 After Going Live

**Celebrate!** v2.0.0 is live! 🚀

**Next:**
- Monitor crash rates in Play Console
- Watch for user reviews/ratings
- Plan Apple App Store submission when ready

---

## 🔑 Important Links

- **Google Play Console:** https://play.google.com/console
- **App Link:** https://play.google.com/store/apps/details?id=com.policypilot360.app
- **Privacy Policy:** https://policypilot360.com/privacy
- **Terms of Service:** https://policypilot360.com/terms
- **EAS Dashboard:** https://expo.dev

---

## 📞 Troubleshooting

### "EAS build failed"
```bash
# Check project
eas project id

# View recent builds
eas build:list --limit 10

# View specific build logs
eas build:view [build-id]
```

### "Can't upload .aab to Play Console"
- File might be corrupted
- Try re-downloading from EAS link
- If persists, rebuild: `eas build --platform android`

### "Build stuck in review"
- Typical review time: 2-4 hours
- After 24 hours with no response: contact Google Play Support

---

## 📋 Submission Checklist

Before hitting submit:

**Google Play Console:**
- [ ] v2.0.0 uploaded
- [ ] Release notes added
- [ ] Privacy policy URL set
- [ ] Support email configured
- [ ] Age rating: 4+
- [ ] No "debug" or "beta" in version name
- [ ] Screenshots current
- [ ] App description accurate

**Post-Submission:**
- [ ] Check Play Console status every 30 min
- [ ] Watch for approval email
- [ ] Save approval confirmation
- [ ] Monitor crash rates after approval
- [ ] Respond to user reviews

---

## 🚀 You're Ready!

**Commands to run on your machine:**

```bash
# 1. Build AAB
cd /Users/customers2unow/PolicyPilot-Export/code/policypilot360-mobile
eas build --platform android --non-interactive

# 2. Wait for email saying build complete
# 3. Download .aab file from EAS link

# 4. Go to Google Play Console
# 5. Create new release
# 6. Upload .aab
# 7. Add release notes (provided above)
# 8. Submit for review

# 9. Wait 2-4 hours for approval

# 10. When approved - DEPLOYED! 🎉
```

**Questions?** Check GOOGLE_PLAY_UPDATE.md or troubleshooting section above.

**Let's get v2.0.0 live!** 🚀📱
