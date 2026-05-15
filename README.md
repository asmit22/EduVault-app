# EduVault App

React Native (Expo) mobile app for the EduVault college resource platform.
Same Supabase backend as the website — students can use either interchangeably.

## Stack
- **Expo SDK 51** with Expo Router (file-based navigation)
- **React Native** for Android & iOS
- **Supabase** — same project as your website
- **EAS Build** for Play Store deployment

---

## Project Structure

```
app/
  _layout.jsx          Root layout + auth provider
  index.jsx            Redirect to login or dashboard
  (auth)/
    login.jsx          Sign in screen
    signup.jsx         Sign up screen
  (tabs)/
    _layout.jsx        Bottom tab navigator
    index.jsx          Dashboard
    papers.jsx         Question Papers
    notes.jsx          Notes
    profile.jsx        Profile & sign out
  admin/
    index.jsx          Upload papers, notes, subjects
    users.jsx          Manage user roles
components/ui/         Button, Input, Card, Badge, Skeleton...
context/AuthContext    Global auth state
hooks/useData.js       Data fetching hooks
lib/supabase.js        Supabase client (AsyncStorage session)
constants/theme.js     Colors, spacing, radius, font sizes
```

---

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
```bash
cp .env.example .env
```
Fill in your Supabase values — same ones as your website:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install Expo Go on your phone
- Android: https://play.google.com/store/apps/details?id=host.exp.exponent
- iOS: https://apps.apple.com/app/expo-go/id982107779

### 4. Run
```bash
npm start
```
Scan the QR code with Expo Go. The app loads on your phone instantly.

---

## Add document picker dependency
```bash
npx expo install expo-document-picker
```
This is needed for file uploads in the admin panel.

---

## Deploy to Play Store

### Step 1 — Create an Expo account
Sign up at https://expo.dev

### Step 2 — Install EAS CLI
```bash
npm install -g eas-cli
eas login
```

### Step 3 — Configure your project
```bash
eas build:configure
```
This links your local project to Expo's build servers.

### Step 4 — Update app.json
Change these to your own values:
```json
"android": {
  "package": "com.yourname.eduvault"  // must be unique on Play Store
}
```

### Step 5 — Build an APK for testing
```bash
npm run build:preview
```
This produces an APK you can install directly on any Android phone.
EAS emails you the download link when it's done (~10-15 mins).

### Step 6 — Create a Google Play Console account
- Go to https://play.google.com/console
- Pay the one-time $25 registration fee
- Create a new app

### Step 7 — Build a production AAB (App Bundle)
```bash
npm run build:android
```
This produces a `.aab` file which is what Play Store requires.

### Step 8 — Upload to Play Store
1. In Play Console → your app → Production → Create new release
2. Upload the `.aab` file EAS gives you
3. Fill in the store listing (description, screenshots, etc.)
4. Submit for review (~3-7 days for first submission)

---

## Add Supabase redirect URL for mobile
In Supabase → Authentication → URL Configuration → Redirect URLs, add:
```
eduvault://**
```
This handles the email verification deep link on mobile.

---

## Key differences from the website

| Feature | Website | App |
|---------|---------|-----|
| Session storage | localStorage | AsyncStorage |
| File upload | Browser File API | expo-document-picker |
| File download | Anchor click | Linking.openURL |
| Routing | React Router | Expo Router |
| Styling | CSS | StyleSheet |
| Deployment | Vercel (auto) | EAS Build + Play Console |

The Supabase database, RLS policies, storage buckets, and all data are 100% shared.
