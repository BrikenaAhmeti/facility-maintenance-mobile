# DomusCare Mobile

Expo React Native app for the Facility Maintenance platform. The Identity service provides the
account and role for each session. Settings keep English or Albanian, the brand theme, and light,
dark or system appearance on the device.

## Development

Use Node 22.19.0 or a compatible version and install dependencies.

```sh
npm ci
cp .env.example .env
```

Set `EXPO_PUBLIC_IDENTITY_URL` to Identity's base URL, including `/api/v1`. Use
`http://127.0.0.1:3001/api/v1` for the iOS Simulator or `http://10.0.2.2:3001/api/v1` for
the standard Android emulator when Identity is running on the host. On an Android device
connected via USB, `adb reverse tcp:3001 tcp:3001` lets the app use the loopback URL. Use a
trusted HTTPS address for a shared environment. Expo exposes `EXPO_PUBLIC_` variables to the app.
Keep credentials out of them. The [backend repository](https://github.com/BrikenaAhmeti/facility-maintenance-backend)
has the local stack setup for Identity.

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
  The Identity HTTP calls live under `auth/api`.
- `src/locales` contains the typed English and Albanian dictionaries.

Platform admins go to `/admin`, dispatchers to `/dispatch`, client admins and members to
`/client`, and both technician roles to `/tech`. Guests can sign in or open Settings.
Sessions are held in memory for this app foundation. The next launch asks for sign-in.
Identity and the other APIs enforce permissions for their data.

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
