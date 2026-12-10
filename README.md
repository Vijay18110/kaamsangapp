# KaamSang Mobile (React Native / Expo)

Production-ready React Native mobile app with feature and theme parity to KaamSang Web (`#1d3d31` Emerald Green, `#f7f8f2` Cream, `#6ea345` Accent).

## Features Included
- **Explore (`ExploreScreen`)**: Find Jobs & Find People tabs, GPS radius (`5–100 km`), live search by keyword, Name, or Member Code (`KS...`), category chips, infinite scroll (`FlatList`), pull-to-refresh, green/red availability lights, disabled actions on unavailable cards, native `tel:` call, native OS Share, bookmarking, and Details modal with reviews.
- **Activity (`ActivityScreen`)**: Search by Name or `KS...` code, Alerts, Bookings (confirm, decline, counteroffer negotiation, start/complete work, reviews, cancel, timeline history, live chat thread), Applications, and Contact Requests.
- **My Posts (`PostsScreen`)**: Search, create, edit (`react-hook-form` validation), pause/resume skills, and close/reopen job posts.
- **Business (`BusinessScreen`)**: Organizations CRUD, pending team invitations, Team Members modal with `KS` code display, role switcher, and live Member Code / Name invite lookup.
- **Profile (`ProfileScreen`)**: Native Camera & Gallery avatar/cover upload (`expo-image-picker`), cover presets, one-tap Member Code copy (`expo-clipboard`), Profile Strength meter, Personal & Address form, Work Experience manager, Weekly Schedule editor, Saved & Blocked list, and configurable API Server URL.
- **Native Capabilities**: `expo-location` (GPS + reverse geocode), `expo-image-picker`, `expo-secure-store` (encrypted JWT + refresh token rotation), `expo-haptics`, `expo-clipboard`, native `Linking`, and `Share`.

## Running Locally
1. Ensure `@kaamsang/api` is running on port `4000`.
2. Start Expo dev server:
   ```bash
   cd KaamSang/apps/mobile
   npx expo start
   ```
   - **Real Android/iOS Phone (Expo Go)**: Scan the QR code. In Profile -> **API Server URL**, set `http://<YOUR_PC_LAN_IP>:4000/api/v1` (e.g. `http://192.168.80.109:4000/api/v1`).
   - **Android Emulator / USB Device (Native Build)**:
     ```bash
     npx expo run:android
     ```
     (Defaults to `http://10.0.2.2:4000/api/v1` on Android emulators.)
