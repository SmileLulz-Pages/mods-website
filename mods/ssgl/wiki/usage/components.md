# **Components**

Components are created through `GuiElement`.

They can be added directly to a GUI or placed inside layouts and scroll areas.

---

## Labels

Labels display text without user interaction.

```java
GuiElement.label("General Settings");
```

For translated text:

```java
GuiElement.label(Component.translatable("mymod.gui.general"));
```

Labels support left, center, and right alignment.

```java
GuiElement.label("Centered Label")
    .align(Alignment.CENTER);
```

---

## Buttons

Buttons use Minecraft's native button widget.

```java
GuiElement.button("Apply", this::applySettings);
```

You can also use a `Component`:

```java
GuiElement.button(
    Component.translatable("mymod.gui.apply"),
    this::applySettings
);
```

Buttons execute the supplied `Runnable` when activated.

---

## Toggle Buttons

Toggles provide a simple ON/OFF control.

```java
GuiValue<Boolean> enabled = GuiValue.of(true);

gui.add(
    GuiElement.toggle("Enabled", enabled)
);
```

The button displays either `ON` or `OFF` and stays synchronized with its `GuiValue`, including when the value changes externally.

```java
enabled.set(false);
```

---

## State Buttons

State buttons let users cycle through the values of an enum.

Define an enum:

```java
public enum RenderMode {
    FAST,
    BALANCED,
    QUALITY
}
```

Create a value:

```java
GuiValue<RenderMode> mode = GuiValue.of(RenderMode.BALANCED);
```

Add the button:

```java
GuiElement.stateButton("Render Mode", mode);
```

Each click advances to the next enum value. After the last value, it returns to the first.

The default display uses the enum constant name.

### Custom value display

You can provide a formatter to control how each value is displayed.

```java
GuiElement.stateButton(
    "Render Mode",
    mode,
    state -> switch (state) {
        case FAST -> Component.literal("Fast");
        case BALANCED -> Component.literal("Balanced");
        case QUALITY -> Component.literal("High Quality");
    }
);
```

The formatter can also return translated components.

```java
GuiElement.stateButton(
    Component.translatable("mymod.gui.render_mode"),
    mode,
    state -> Component.translatable(
        "mymod.gui.render_mode." + state.name().toLowerCase()
    )
);
```

State buttons require an enum with at least two values. They stay synchronized when their `GuiValue` changes externally.

---

## Width and Height

You can set a component's preferred width and height.

```java
GuiElement.button("Apply", this::applySettings)
    .width(120)
    .height(24);
```

Each component has a minimum height. SSGL checks this when configuring the element.

---

## Tooltips

Tooltips can be added to individual components using `.tooltip()`.

```java
GuiElement.button("Apply", this::applySettings)
    .tooltip("Apply the current settings");
```

You can also use a translated component:

```java
GuiElement.toggle("Enabled", enabled)
    .tooltip(Component.translatable("mymod.gui.enabled.tooltip"));
```

See the [Tooltips](https://mods.smilelulz.com/mods/ssgl/wiki/usage/tooltips/) page for more examples.
