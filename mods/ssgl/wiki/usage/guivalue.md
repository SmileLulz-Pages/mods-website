# **GuiValue**

`GuiValue<T>` stores a value that can be shared between GUI components and the rest of your mod.

Components update the value when used, and can reflect changes made elsewhere in your code.

---

## Creating a value

Use `GuiValue.of()`:

```java
GuiValue<Boolean> enabled = GuiValue.of(true);

GuiValue<Integer> amount = GuiValue.of(10);

GuiValue<Double> volume = GuiValue.of(0.5);

GuiValue<String> username = GuiValue.of("Steve");
```

The initial value determines the generic type. Values cannot be null.

---

## Reading and changing values

Use `get()` to read the current value:

```java
double currentVolume = volume.get();
```

Use `set()` to change it:

```java
volume.set(0.75);
```

`set()` returns the same `GuiValue`.

A change is only reported when the new value differs from the previous value.

---

## Binding to components

Pass the same `GuiValue` to any component that supports it.

```java
GuiValue<Boolean> enabled = GuiValue.of(true);

gui.add(
    GuiElement.toggle("Enabled", enabled)
);
```

When the player clicks the toggle, the value is updated.

You can also change it from your mod:

```java
enabled.set(false);
```

The displayed component state will reflect the change.

This also works with sliders, text fields, numeric fields, and state buttons.

---

## Change listeners

Use `onChange()` to register a listener.

```java
volume.onChange(value -> {
    LOGGER.info("Volume changed: {}", value);
});
```

The listener receives the new value.

Multiple listeners can be registered, and they remain attached to the `GuiValue`.

---

## Removable listeners

For listeners that are only needed temporarily, use `subscribe()`.

```java
GuiValue.Subscription subscription =
    volume.subscribe(value -> {
        LOGGER.info("Volume: {}", value);
    });
```

Remove the listener when it is no longer needed:

```java
subscription.close();
```

Closing a subscription does not remove other listeners.

---

## When listeners are called

Listeners run when the value changes.

```java
GuiValue<Integer> amount = GuiValue.of(10);

amount.onChange(value -> {
    LOGGER.info("Amount: {}", value);
});

amount.set(10); // No notification.
amount.set(20); // Notification.
```

---

## Threading

Listeners execute on the thread that calls `set()`.

For GUI-related changes from asynchronous tasks, use Minecraft's client thread:

```java
Minecraft.getInstance().execute(() -> {
    volume.set(newVolume);
});
```

This is important when updating GUI values from camera, screenshot, or other background operations.
