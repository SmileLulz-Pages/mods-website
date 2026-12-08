# **API Reference**

This page lists the main public methods available in SSGL.

---

## SSGL

| Method              | Description                                   |
| ------------------- | --------------------------------------------- |
| `create(String)`    | Creates a GUI with a text title               |
| `create(Component)` | Creates a GUI with a component title          |
| `id(String)`        | Creates an identifier in the `ssgl` namespace |
| `config(String)`    | Creates a JSON configuration                  |

---

## Gui

| Method                        | Description                                            |
| ----------------------------- | ------------------------------------------------------ |
| `add(GuiElement)`             | Adds an element                                        |
| `add(GuiLayout)`              | Adds a layout                                          |
| `add(GuiScrollArea)`          | Adds a scroll area                                     |
| `label(String)`               | Adds a label                                           |
| `label(Component)`            | Adds a label using a component                         |
| `button(String, Runnable)`    | Adds a button                                          |
| `button(Component, Runnable)` | Adds a button using a component                        |
| `contentWidth(int)`           | Sets the preferred content width                       |
| `spacing(int)`                | Sets root-element spacing                              |
| `boldTitle(boolean)`          | Controls title boldness                                |
| `clear()`                     | Removes root elements                                  |
| `open(boolean)`               | Opens the GUI and controls singleplayer pause behavior |
| `close()`                     | Closes the GUI and restores the previous screen        |

---

## GuiElement

### Components

|Component|Factory|
|---|---|
|Button|`button(String, Runnable)`|
|Button|`button(Component, Runnable)`|
|Label|`label(String)`|
|Label|`label(Component)`|
|Toggle|`toggle(String, GuiValue<Boolean>)`|
|Toggle|`toggle(Component, GuiValue<Boolean>)`|
|State button|`stateButton(String, GuiValue<E>)`|
|State button|`stateButton(Component, GuiValue<E>)`|
|Formatted state button|`stateButton(String, GuiValue<E>, Function<E, Component>)`|
|Formatted state button|`stateButton(Component, GuiValue<E>, Function<E, Component>)`|

### Sliders

| Factory                                                       | Description                              |
| ------------------------------------------------------------- | ---------------------------------------- |
| `slider(String, double, double, GuiValue<Double>)`            | Continuous slider                        |
| `slider(Component, double, double, GuiValue<Double>)`         | Continuous slider with a component label |
| `slider(String, double, double, double, GuiValue<Double>)`    | Stepped slider                           |
| `slider(Component, double, double, double, GuiValue<Double>)` | Stepped slider with a component label    |

### Input fields

|Component|Factory|
|---|---|
|Text field|`textField(String, GuiValue<String>)`|
|Text field|`textField(String, String, GuiValue<String>)`|
|Text field|`textField(Component, Component, GuiValue<String>)`|
|Integer field|`integerField(String, GuiValue<Integer>)`|
|Integer field|`integerField(String, String, GuiValue<Integer>)`|
|Integer field|`integerField(Component, Component, GuiValue<Integer>)`|
|Decimal field|`doubleField(String, GuiValue<Double>)`|
|Decimal field|`doubleField(String, String, GuiValue<Double>)`|
|Decimal field|`doubleField(Component, Component, GuiValue<Double>)`|

### Image buttons

| Factory                                       | Description                                |
| --------------------------------------------- | ------------------------------------------ |
| `imageButton(Identifier, Runnable)`           | Resource image with default dimensions     |
| `imageButton(Identifier, int, int, Runnable)` | Resource image with custom dimensions      |
| `imageButton(Runnable)`                       | Empty image button with default dimensions |
| `dynamicImageButton(...)`                     | Displays a registered dynamic texture      |

Image buttons also have overloads for custom narration, dimensions, and tooltips. See the Image Buttons page for examples.

### Element options

| Method               | Description                                     |
| -------------------- | ----------------------------------------------- |
| `width(int)`         | Sets preferred width                            |
| `height(int)`        | Sets height, subject to the component's minimum |
| `align(Alignment)`   | Sets horizontal alignment                       |
| `tooltip(String)`    | Sets a text tooltip                             |
| `tooltip(Component)` | Sets a component tooltip                        |

---

## GuiLayout

| Method               | Description                   |
| -------------------- | ----------------------------- |
| `vertical()`         | Creates a vertical layout     |
| `horizontal()`       | Creates a horizontal layout   |
| `gap(int)`           | Sets spacing between children |
| `add(GuiElement)`    | Adds an element               |
| `add(GuiLayout)`     | Adds a nested layout          |
| `add(GuiScrollArea)` | Adds a scroll area            |

---

## GuiScrollArea

| Method               | Description                                            |
| -------------------- | ------------------------------------------------------ |
| `vertical(int)`      | Creates a vertical scroll area with a preferred height |
| `gap(int)`           | Sets spacing between children                          |
| `add(GuiElement)`    | Adds an element                                        |
| `add(GuiLayout)`     | Adds a layout                                          |
| `add(GuiScrollArea)` | Adds a nested scroll area                              |

---

## GuiValue

| Method                   | Description                    |
| ------------------------ | ------------------------------ |
| `of(T)`                  | Creates a value holder         |
| `get()`                  | Returns the current value      |
| `set(T)`                 | Changes the value              |
| `onChange(Consumer<T>)`  | Registers a permanent listener |
| `subscribe(Consumer<T>)` | Registers a removable listener |

`subscribe()` returns a `GuiValue.Subscription`, which can be closed with `close()`.

---

## GuiConfig

| Method                           | Description                                                  |
| -------------------------------- | ------------------------------------------------------------ |
| `SSGL.config(String)`            | Creates a JSON config                                        |
| `bool(String, boolean)`          | Registers a Boolean setting                                  |
| `intValue(String, int)`          | Registers an Integer setting                                 |
| `doubleValue(String, double)`    | Registers a Double setting                                   |
| `string(String, String)`         | Registers a String setting                                   |
| `enumValue(String, Class<E>, E)` | Registers an Enum setting                                    |
| `save()`                         | Saves registered values and returns whether saving succeeded |
| `file()`                         | Returns the config file path                                 |

---

## Alignment

| Value              | Description      |
| ------------------ | ---------------- |
| `Alignment.LEFT`   | Left alignment   |
| `Alignment.CENTER` | Center alignment |
| `Alignment.RIGHT`  | Right alignment  |
