# **Enum Value**

## `enumValue()`

Creates an enum value.

For example:

```java
public enum CameraMode {FIRST, THIRD}
```

Register it like this:

```java
EnumValue<CameraMode> mode = category.enumValue(
        "mode",
        CameraMode.class,
        CameraMode.THIRD
);
```

## `enumType()`

Gets the enum class.

```java
Class<CameraMode> type = mode.enumType();
```

## `get()`

```java
CameraMode mode = value.get();
```

## `set()`

```java
value.set(CameraMode.FIRST);
```

## `getDefault()`

```java
CameraMode defaultMode = value.getDefault();
```

## `resetToDefault()`

```java
value.resetToDefault();
```

## `comment()`

```java
value.comment("Controls the camera mode");
```

## `tooltip()`

Adds a tooltip for the Mod Menu UI.

Using a normal string:

```java
value.tooltip("Changes how the camera behaves");
```

Using a translatable component:

```java
value.tooltip(Component.translatable("mymod.config.camera_mode.tooltip"));
```

For the second form, add the translation key to your mod's language file. See [Config Value Common APIs](../config-value-common-apis/) for the full example.

Both forms are supported.
