# DomusCare Mobile

Expo React Native app for the Facility Maintenance platform. The Identity service provides the
account and role for each session. Settings keep English or Albanian, the brand theme, and light,
dark or system appearance on the device.

## Development

Use Node 22.19.0 or a compatible version and install dependencies.

```sh
npm ci
```

### API connections

In development the app uses the iOS Simulator's `127.0.0.1` or the Android emulator's
`10.0.2.2` to reach the host. Run the services on the ports below. Android reaches the host's
IPv4 loopback address. [Android emulator networking](https://developer.android.com/studio/run/emulator-networking-address)

See the [backend repository](https://github.com/BrikenaAhmeti/facility-maintenance-backend)
for the local service setup.

| Service | Port | Base URL override |
| --- | --- | --- |
| Identity | 3001 | `EXPO_PUBLIC_IDENTITY_URL` |
| Property | 3002 | `EXPO_PUBLIC_PROPERTY_URL` |
| Maintenance | 3000 | `EXPO_PUBLIC_MAINTENANCE_URL` |
| Notifications | 3003 | `EXPO_PUBLIC_NOTIFICATIONS_URL` |

For a physical phone or release build, copy `.env.example` to `.env` and set
`EXPO_PUBLIC_API_GATEWAY_URL` to a device-reachable HTTPS gateway with a certificate the device
trusts. The gateway must route the services' `/api/v1` paths. For separate hosts, set the
individual HTTPS bases in the table. Each service override takes precedence over the gateway.
An origin with or without `/api/v1` works. Restart the development server and reload the app
after changing the bases.

For an Android phone connected over USB, `adb reverse tcp:3001 tcp:3001` forwards Identity.
Repeat for the other three ports and set their overrides to the corresponding
`http://127.0.0.1:<port>/api/v1` addresses in a development build.

Keep server credentials and private keys out of the mobile repository and its environment files.
`EXPO_PUBLIC_` values appear in the app bundle. The API variables take URL bases only.
[Expo environment variables](https://docs.expo.dev/guides/environment-variables/)

### Android

Install Android Studio with the Android 17 SDK (API 37), Platform Tools, and an emulator or USB
device. Use JDK 17 and set `ANDROID_HOME` to the SDK location. With a device running:

```sh
npm run android
```

This builds and installs a local development client. Use `npm start` to reconnect it in later
sessions. After native dependency changes, rebuild the client. The `development` profile in
`eas.json` can produce an internal Android APK once the project is linked in EAS.
See the [Expo Android setup guide](https://docs.expo.dev/workflow/android-studio-emulator/)
and [development build guide](https://docs.expo.dev/guides/local-app-development/).

For the iOS Simulator, use Xcode and CocoaPods and run `npm run ios`.

## App structure

- `src/app` contains the Expo Router routes and route guards.
- `src/features/auth` and `src/features/settings` use `model`, `viewmodel` and `view` folders.
  HTTP calls and preference storage live in models. View-models manage screen and request state.
- `src/model` contains the shared JSON API client and service bases.
- `src/locales` contains the typed English and Albanian dictionaries.

Platform admins go to `/admin`, dispatchers to `/dispatch`, client admins and members to
`/client`, and both technician roles to `/tech`. Guests can sign in or open Settings.
Sessions are held in memory for this app foundation. The next launch asks for sign-in.
Identity and the other APIs enforce permissions for their data.

Requests send the current app language and time out after 12 seconds. TanStack Query keeps the
profile in memory for the active session and retries a transient read failure once. The sign-in
and profile screens offer a retry action after a connection failure. Sign-in attempts are sent
only when submitted.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npx expo install --check
npx expo export --platform android
```

## Hosted Git

Check `git remote -v` before connecting the local repository to GitHub. If there is already an
origin, verify it points to the mobile repository. To publish later, create an empty hosted
repository and use its clone URL as `origin` if the local repository needs one. Push `main`
after reviewing and committing the files. See [GitHub's guide for existing local repositories](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github).
