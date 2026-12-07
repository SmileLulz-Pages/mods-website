# **Int Value**

## `intValue()`

Creates an integer value.

```java
IntValue distance = category.intValue("distance", 4);
```

The second argument is the default value.

## `min()`

Sets the minimum value.

```java
distance.min(1);
```

If no minimum is provided, SSCL uses `0`.

## `max()`

Sets the maximum value.

```java
distance.max(32);
```

If no maximum is provided, there is no practical maximum limit.

## `min()`

Gets the effective minimum.

```java
int min = distance.min();
```

## `max()`

Gets the effective maximum.

```java
int max = distance.max();
```

## Slider Behavior

An integer becomes a slider in Mod Menu only when both `min()` and `max()` are explicitly set.

```java
category.intValue("distance", 4)
        .min(1)
        .max(32);
```

If only one bound is set, or no bounds are set, Mod Menu uses an edit box instead.

## `rangeComment()`

Controls the automatic range comment in the TOML file. Enabled by default.

With:

```java
.min(1)
.max(32)
```

SSCL automatically adds the comment:

```toml
# Range: 1 - 32
```

To disable it, use:

```java
.rangeComment(false)
```

## `get()`

```java
int value = distance.get();
```

## `set()`

```java
distance.set(8);
```

## `getDefault()`

```java
int defaultValue = distance.getDefault();
```

## `resetToDefault()`

```java
distance.resetToDefault();
```

## `comment()`

Adds a TOML comment.

```java
distance.comment("Maximum distance in blocks");
```

## `tooltip()`

Adds a tooltip for the Mod Menu UI.

Using a normal string:

```java
value.tooltip("Controls how far the feature can reach");
```

Using a translatable component:

```java
value.tooltip(Component.translatable("mymod.config.feature_distance.tooltip"));
```

For the second form, add the translation key to your mod's language file. See [Config Value Common APIs](../config-value-common-apis/) for the full example.

Both forms are supported.
