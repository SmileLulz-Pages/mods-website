# **Boolean Value**

## `bool()`

Creates a boolean value.

```java
BooleanValue enabled = category.bool("enabled", true);
```

The second argument is the default value.

## `get()`

Gets the current value.

```java
boolean enabled = value.get();
```

## `set()`

Changes the current value.

```java
value.set(false);
```

## `getDefault()`

Gets the default value.

```java
boolean defaultValue = value.getDefault();
```

## `resetToDefault()`

Resets the value back to its default value.

```java
value.resetToDefault();
```

## `comment()`

Adds a TOML comment.

```java
value.comment("Whether the feature is enabled");
```

## `tooltip()`

Adds a tooltip for the Mod Menu UI.

Using a normal string:

```java
value.tooltip("Turns the feature on or off");
```

Using a translatable component:

```java
value.tooltip(Component.translatable("mymod.config.enabled.tooltip"));
```

For the second form, add the translation key to your mod's language file. See [Config Value Common APIs](../config-value-common-apis/) for the full example.

Both forms are supported.
