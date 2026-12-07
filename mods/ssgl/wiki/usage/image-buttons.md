# **Image Buttons**

Image buttons display an image without a text label.

They are useful for camera previews, screenshot thumbnails, image selectors, and other visual interfaces.

---

## Basic image button

Create an identifier for your texture:

```java
Identifier cameraImage =
    Identifier.fromNamespaceAndPath(
        "mymod",
        "textures/gui/camera.png"
    );
```

Add the image button:

```java
gui.add(
    GuiElement.imageButton(
        cameraImage,
        this::openCamera
    )
);
```

The default button size is 64 x 64 pixels.

---

## Custom dimensions

You can provide a custom button width and height.

```java
GuiElement.imageButton(
    cameraImage,
    96,
    64,
    this::openCamera
);
```

---

## Image scaling

SSGL preserves the original image aspect ratio.

Images are scaled to fit inside the button:

- Images are not stretched
- Images are not cropped
- The full image remains visible
- Images are centered inside the button

Both horizontal and vertical images are supported.

---

## Missing images

When no image is supplied, or when a resource image cannot be loaded, SSGL displays a question mark (`?`).

```java
GuiElement.imageButton(this::openCamera);
```

You can also specify custom dimensions for an empty image button:

```java
GuiElement.imageButton(
    96,
    64,
    this::openCamera
);
```

---

## Alignment

Image buttons support the same alignment options as other elements.

```java
GuiElement.imageButton(
    cameraImage,
    96,
    64,
    this::openCamera
).align(Alignment.CENTER);
```

Alignment controls the position of the button inside its allocated space. The image itself remains centered inside the button.

---

## Tooltips

Image buttons support tooltips through `.tooltip()`.

```java
GuiElement.imageButton(
    cameraImage,
    this::openCamera
).tooltip("Open camera");
```

Translated tooltips are supported too:

```java
GuiElement.imageButton(
    cameraImage,
    this::openCamera
).tooltip(Component.translatable("mymod.gui.camera.tooltip"));
```

---

## Accessibility narration

You can provide a narration component for accessibility. It is not displayed on the button.

```java
GuiElement.imageButton(
    Component.translatable("mymod.gui.camera.narration"),
    cameraImage,
    96,
    64,
    this::openCamera
);
```

Use a meaningful description so the purpose of the image button is clear.

---

## Dynamic images

SSGL can display textures that are registered at runtime. This is useful for camera previews, captured photos, and screenshot galleries.

Your mod is responsible for creating and registering the dynamic texture with Minecraft. SSGL only displays it.

```java
gui.add(
    GuiElement.dynamicImageButton(
        Component.translatable("mymod.gui.photo"),
        photoTexture,
        photoWidth,
        photoHeight,
        camera::hasPhoto,
        96,
        64,
        this::openPhoto
    )
);
```

The parameters include:

|Parameter|Description|
|---|---|
|`narration`|Accessible description|
|`image`|Registered texture identifier|
|`imageWidth`|Original image width|
|`imageHeight`|Original image height|
|`imageAvailable`|Checks whether an image is available|
|`buttonWidth`|Button width|
|`buttonHeight`|Button height|
|`onPress`|Click action|

A default 64 x 64 button size is also available:

```java
GuiElement.dynamicImageButton(
    Component.literal("Photo"),
    photoTexture,
    photoWidth,
    photoHeight,
    camera::hasPhoto,
    this::openPhoto
);
```

Dynamic image buttons also support tooltips.

```java
GuiElement.dynamicImageButton(
    Component.literal("Photo"),
    photoTexture,
    photoWidth,
    photoHeight,
    camera::hasPhoto,
    Component.literal("View captured photo"),
    this::openPhoto
);
```

The image availability supplier is checked during rendering. When it returns `false`, the question mark placeholder is displayed.

Your mod remains responsible for updating and releasing the dynamic texture.
