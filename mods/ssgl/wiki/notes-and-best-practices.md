# **Notes and Best Practices**

---

## Use Components for translated text

Use `Component.translatable()` for text that should support localization.

This includes GUI titles, labels, buttons, state values, and tooltips.

---

## Use GuiValue for shared settings

When a setting is used by multiple components or other parts of your mod, store it in a `GuiValue`.

This keeps the components synchronized with the same value.

---

## Use layouts

Prefer `GuiLayout.vertical()` and `GuiLayout.horizontal()` instead of positioning every component manually.

Layouts make it easier to organize controls and adjust the interface later.

---

## Use scroll areas for larger interfaces

Use `GuiScrollArea.vertical()` when the GUI contains more content than comfortably fits on the screen.

SSGL can reduce the preferred viewport height to fit the available screen space.

---

## Choose what to save

Use `GuiConfig` for values that should persist after the game closes.

Not every `GuiValue` needs to be saved. Register only the settings you want in the JSON file.

Remember to call `save()` when the player applies or saves their settings.

---

## Keep config keys stable

Choose descriptive JSON keys and avoid changing them between releases.

Enum values are stored by their constant names. Renaming an enum constant may cause an existing saved value to use its default instead.

---

## Use tooltips where needed

Tooltips are useful when a setting needs a short explanation.

Keep them clear and avoid repeating the component's label.

---

## Handle dynamic textures in your mod

SSGL can display registered dynamic textures, but your mod is responsible for creating, updating, and releasing them.

---

## Use the client thread

GUI creation, screen changes, and GUI-related value updates should run on Minecraft's client thread.

For asynchronous work, schedule updates with:

```java
Minecraft.getInstance().execute(() -> {
    guiValue.set(newValue);
});
```
