import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "world.atlantislabs.littledragon"
    compileSdk = 36
    defaultConfig {
        applicationId = "world.atlantislabs.littledragon"
        minSdk = 26
        targetSdk = 36
        versionCode = 3
        versionName = "0.0.3"
    }
    buildTypes { debug { applicationIdSuffix = ".test" } }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin { compilerOptions { jvmTarget.set(JvmTarget.JVM_17) } }

// The app always ships the web app as it is right now: built fresh, never a stale copy.
val buildWeb = tasks.register<Exec>("buildWeb") {
    workingDir = rootDir.resolve("..")
    commandLine("npm", "run", "build")
}
val copyWeb = tasks.register<Sync>("copyWeb") {
    dependsOn(buildWeb)
    from(rootDir.resolve("../dist"))
    into(projectDir.resolve("src/main/assets/web"))
}
tasks.named("preBuild") { dependsOn(copyWeb) }
