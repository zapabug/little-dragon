# Releasing Little Dragon on Zapstore

1. Bump `versionCode` and `versionName` in `android/app/build.gradle.kts`, `version` in `package.json` and `APP_VER` in
   `src/lib/benchmark.js`; add the release to `CHANGELOG.md`.
2. `cd android && ./gradlew assembleRelease` (needs `JAVA_HOME` for Java 21 and `ANDROID_HOME`). It builds the web app
   fresh and copies it in every time.
3. `scripts/sign-release.sh`. The key is `~/.android-keys/littledragon-release.{p12,env}`.
   **Back it up: without it there are no more updates.**
4. `zapstore check`, then `zapstore publish -q`. `pending` is normal for a minute.

The first publish of a new key needs the one-time zsp patch described in Strider's `RELEASING.md`.

The debug build installs next to the real one, as `world.atlantislabs.littledragon.test`.
