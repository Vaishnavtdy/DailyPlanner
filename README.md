# Daily Planner

A production-ready foundation for a task/habit planning app, built with React
Native CLI + TypeScript, Supabase, Zustand, React Native Paper and MMKV.

## Tech stack

- **React Native CLI** (0.85) + **TypeScript** (strict mode)
- **React Navigation** (native-stack + bottom-tabs)
- **Supabase** (`@supabase/supabase-js`) for auth + Postgres data
- **Zustand** for global state, persisted through MMKV
- **React Native Paper** (Material Design 3) for UI, with full light/dark theming
- **React Native MMKV** for fast local storage (general + encrypted)
- **react-native-dotenv** for build-time environment variables
- **ESLint + Prettier** for linting/formatting

## Project structure

```
src/
├── api/            # Raw Supabase data-access functions (tasks, etc.)
├── assets/         # Images, fonts, static media
├── components/
│   ├── common/     # CustomButton, CustomInput, LoadingSpinner, ScreenContainer, ...
│   └── task/       # TaskCard, PriorityBadge
├── config/         # env.ts, supabase.ts — app bootstrap/config
├── constants/      # App-wide constants
├── hooks/          # useAppTheme, useTaskStats, ...
├── navigation/     # AuthNavigator, MainNavigator, RootNavigator
├── screens/
│   ├── auth/       # LoginScreen, RegisterScreen
│   ├── dashboard/  # DashboardScreen
│   ├── tasks/      # TasksScreen
│   └── profile/    # ProfileScreen
├── services/       # authService, secureStorage (encrypted MMKV + Supabase adapter)
├── store/          # Zustand stores: authStore, taskStore, themeStore
├── theme/          # colors, typography, spacing, radius, light/dark themes
├── types/          # User, Task, Priority, AuthState, navigation types
└── utils/          # storage, date, validation helpers
```

## 1. Install dependencies

```sh
npm install

# iOS only — install native pods
cd ios && bundle install && bundle exec pod install && cd ..
```

## 2. Configure environment variables

Copy the example env file and fill in your Supabase project credentials
(found in your Supabase project's Settings → API):

```sh
cp .env.example .env
```

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

> Variables are injected at build time via `react-native-dotenv` (see
> `babel.config.js` and `src/config/env.ts`). Restart Metro with `--reset-cache`
> after changing `.env`.

## 3. Set up the Supabase database

Run this in the Supabase SQL editor to create the `tasks` table the app
expects (matches the row <-> domain mapping in `src/api/tasks.ts`):

```sql
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  priority text not null check (priority in ('low', 'medium', 'high')),
  due_date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "Users can manage their own tasks"
  on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

## 4. Run the app

```sh
# Start Metro
npm start

# Android
npm run android

# iOS
npm run ios
```

## Linking vector icon fonts

React Native Paper renders icons via `react-native-vector-icons`
(`MaterialCommunityIcons`). This is already wired up:

- **Android**: `android/app/build.gradle` applies `fonts.gradle`
- **iOS**: `Info.plist` declares `MaterialCommunityIcons.ttf` under `UIAppFonts`
- `react-native.config.js` lists the font assets for the RN CLI asset linker

If icons don't render after a fresh clone, run `npx react-native-asset` and
rebuild the native apps.

## Available scripts

| Script                | Description                                  |
| --------------------- | -------------------------------------------- |
| `npm start`           | Start the Metro bundler                      |
| `npm run android`     | Build and run the Android app                |
| `npm run ios`         | Build and run the iOS app                    |
| `npm run lint`        | Run ESLint                                   |
| `npm run lint:fix`    | Run ESLint with autofix                      |
| `npm run format`      | Format source files with Prettier            |
| `npm run format:check`| Check formatting without writing             |
| `npm run typecheck`   | Run the TypeScript compiler in `--noEmit`    |
| `npm test`            | Run Jest tests                               |

## Architecture notes

- **Theming**: `src/theme` defines design tokens (colors, typography, spacing,
  radius) and composes them into `lightTheme`/`darkTheme` MD3 themes for Paper.
  `useAppTheme()` (in `src/hooks`) gives typed access to both Paper's roles and
  our extra tokens (`theme.spacing`, `theme.radius`, `theme.custom`).
- **State**: Zustand stores in `src/store` own auth/task/theme state and persist
  through MMKV (`src/utils/storage.ts`). Stores call into `src/api` /
  `src/services` — never directly into Supabase — keeping data-access mapping
  in one place.
- **Secure storage**: Supabase session tokens are persisted via an *encrypted*
  MMKV instance (`src/services/secureStorage.ts`), never plain AsyncStorage.
- **Navigation**: `RootNavigator` switches between `AuthNavigator` (Login/
  Register) and `MainNavigator` (bottom tabs: Dashboard/Tasks/Profile) based on
  `authStore.status`, restoring any persisted Supabase session on launch.
- **Push notifications**: `react-native-push-notification` and
  `@react-native-community/push-notification-ios` are installed as
  dependencies; wiring up channels/scheduling is left for a follow-up task.
