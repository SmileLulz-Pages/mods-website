# **Setting up SSGL**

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
    implementation "curse.maven:ssgl-1821705:<version-id>"
}
```

You can find the version ID in each version page on Curseforge.

Example: For `SSGL 1.0+26.3`, you can find the version ID here: [https://www.curseforge.com/minecraft/mc-mods/ssgl/files/9737330](https://www.curseforge.com/minecraft/mc-mods/ssgl/files/9737330)

Then replace the `<version-id>` with your preferred version id for your project.

## Declare SSGL as a dependency

Your `fabric.mod.json` must declare SSGL as a dependency:

```json
"depends": {
    // ...
    "ssgl": ">=1.0+26.3"
}
```

Use the appropriate version constraints for your project and the SSGL release you support.

SSGL does not require Fabric API. Your own mod can still use Fabric API independently.

## Imports

The main entry point is:

```java
import smilenotalive.ssgl.SSGL;
```

GUI-related classes are available under:

```java
import smilenotalive.ssgl.gui.*;
```

You can also import individual classes when preferred.
