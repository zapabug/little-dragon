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

Published 0.0.4 (code 4) on 2027-01-01: release event `045f47f7…`.

Published 0.0.3 (code 3) on 2026-12-29: release event `2a6d7c37…`.

Published 0.0.2 (code 2) on 2026-12-29: release event `c9d6ea22…`.

Published 0.0.1 (code 1), the first release, on 2026-12-29: release event `3d9894d2…`. Release cert SHA-256 `ace25cd3…14e827`.
