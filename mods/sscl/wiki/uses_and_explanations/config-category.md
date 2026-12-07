
# **Config Category**

A `ConfigCategory` contains the values belonging to a category.

Categories are created with:

```java
ConfigCategory GENERAL = CONFIG.category("general");
```

## Category Comment

```java
GENERAL.comment("General mod settings.");
```

## Value Factories

### Boolean

```java
GENERAL.bool("enabled", true);
```

### Integer

```java
GENERAL.intValue("distance", 8);
```

### Double

```java
GENERAL.doubleValue("scale", 1.0);
```

### String

```java
GENERAL.string("name", "Steve");
```

### Enum

```java
GENERAL.enumValue(
		"mode",
		Mode.class,
		Mode.NORMAL
);
```

### Boolean List

```java
GENERAL.boolList(
		"features",
		List.of(true, false)
);
```

### Integer List

```java
GENERAL.intList(
		"dimensions",
		List.of(1, 2, 3)
);
```

### Double List

```java
GENERAL.doubleList(
		"scales",
		List.of(0.5, 1.0, 2.0)
);
```

### String List

```java
GENERAL.stringList(
		"names",
		List.of("Steve", "Alex")
);
```

### Enum List

```java
GENERAL.enumList(
		"modes",
		Mode.class,
		List.of(Mode.NORMAL, Mode.FAST)
);
```

## `id()`

Returns the category ID.

```java
String id = GENERAL.id();
```

## `comment()`

Returns the category comment.

```java
String comment = GENERAL.comment();
```

## `values()`

Returns all values registered in the category.

```java
Collection<ConfigValue<?, ?>> values = GENERAL.values();
```

Values are returned in registration order.
