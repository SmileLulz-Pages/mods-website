# **String Value**

## `string()`

Creates a string value.

```java
StringValue name = category.string("name", "Example");
```

## `get()`

```java
String name = value.get();
```

## `set()`

```java
value.set("Something");
```

## `getDefault()`

```java
String defaultValue = value.getDefault();
```

## `resetToDefault()`

```java
value.resetToDefault();
```

## `comment()`

```java
value.comment("Text used by the mod");
```

## `tooltip()`

Adds a tooltip for the Mod Menu UI.

Using a normal string:

```java
value.tooltip("Explains what this text is used for");
```

Using a translatable component:

```java
value.tooltip(Component.translatable("mymod.config.text.tooltip"));
```

For the second form, add the translation key to your mod's language file. See [Config Value Common APIs](../config-value-common-apis/) for the full example.

Both forms are supported.
