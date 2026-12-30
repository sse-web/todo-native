# SSE To-Do (`sse.world.todo`)

React Native (Expo SDK 52) mobile frontend for **SSE To-Do**, matching the 8-screen Life Organizer UI with full **Light / Dark theme** support, **Edit / Update / Delete** modals, and **SSE Accounts** OAuth login (`sse.world.todo:/oauth2redirect`).

## Folder Structure

```text
sse-todo/
├── App.tsx
├── app.json                    # Static Expo config (scheme & package: sse.world.todo)
├── package.json
├── tsconfig.json
├── babel.config.js
├── assets/                     # Bundled illustrations & default avatar
└── src/
    ├── types/index.ts          # Shared TypeScript interfaces
    ├── theme/colors.ts         # Light & Dark design tokens
    ├── data/seedData.ts        # Initial tasks, events, goals, notes, analytics
    ├── utils/helpers.ts        # Formatting & stat calculation helpers
    ├── services/
    │   ├── sseAuth.ts          # SSE Accounts OAuth 2.0 + SecureStore (with dev mock mode)
    │   └── storage.ts          # AsyncStorage local persistence
    ├── context/
    │   ├── ThemeContext.tsx    # Light / Dark theme provider
    │   ├── AuthContext.tsx     # SSE Accounts session provider
    │   └── AppDataContext.tsx  # Full CRUD state for tasks, events, goals, notes, settings
    ├── components/             # Reusable UI & Edit/Update modals
    ├── navigation/
    │   └── AppNavigator.tsx    # 8-screen switcher + BottomNav + global modals & toast
    └── screens/                # All 8 mobile screens
```

## Run Locally

```bash
npm install
npx expo start
```

## Connecting SSE Accounts Backend

1. Open `app.json` and update `expo.extra.sseAuth.issuer` and `clientId` to match your deployed `SSE Accounts` (`sse-account-web`) OAuth application.
2. Ensure `sse.world.todo:/oauth2redirect` is registered as an allowed redirect URI in your OAuth provider.
3. In `src/services/sseAuth.ts`, toggle `USE_MOCK_SSE_AUTH = false` once the backend is live. Until then, tapping **Continue with SSE Accounts** signs you in with a local demo session so you can test the full UI immediately.
