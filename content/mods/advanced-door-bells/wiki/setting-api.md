# **Setting up the API**

## Adding the dependency

In `build.gradle`:

```gradle
repositories {
	// ...
    exclusiveContent {
        forRepository {
            maven {
                url "https://cursemaven.com"
            }
        }
        filter {
            includeGroup "curse.maven"
        }
    }
}
```

```gradle
dependencies {
	// ...
    implementation "curse.maven:advanced-door-bells-1042309:<version-id>"
}
```

You can find the version ID in each version page on Curseforge.

> Example: For Advanced Door Bells `1.3+26.3`, you can find the version ID here: https://www.curseforge.com/minecraft/mc-mods/advanced-door-bells/files/10138079

Then replace the `<version-id>` with your preferred version id for your project.

## Declare Advanced Door Bells as a dependency

Your `fabric.mod.json` must declare SSCL as a dependency:

```json
"depends": {
	// ...
	"advanced-door-bells": ">=1.3+26.3"
}
```

Then you can import `net.smilenotalive.advanceddoorbells.api.DoorBellApi` in your classes.
