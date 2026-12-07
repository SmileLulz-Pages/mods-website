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
    implementation "curse.maven:sscl-1717796:<version-id>"
}
```

You can find the version ID in each version page on Curseforge.

Example: For `SSCL 1.4+26.3`, you can find the version ID here: [https://www.curseforge.com/minecraft/mc-mods/sscl/files/9210840](https://www.curseforge.com/minecraft/mc-mods/sscl/files/9210840)

Then replace the `<version-id>` with your preferred version id for your project.

## Declare SSGL as a dependency

Your `fabric.mod.json` must declare SSCL as a dependency:

```json
"depends": {
	// ...
	"sscl": ">=1.4+26.3"
}
```

Then you can import `smilenotalive.sscl.SSCL` in your classes.
