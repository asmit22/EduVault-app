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

