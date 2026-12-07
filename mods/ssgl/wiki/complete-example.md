# **Complete Example**

This example combines common SSGL features in one screen.

It includes JSON configuration, toggles, a state button, input fields, sliders, tooltips, and an image button.

```java
package com.example.mymod.client;

import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;

import smilenotalive.ssgl.SSGL;
import smilenotalive.ssgl.config.GuiConfig;
import smilenotalive.ssgl.gui.Alignment;
import smilenotalive.ssgl.gui.Gui;
import smilenotalive.ssgl.gui.GuiElement;
import smilenotalive.ssgl.gui.GuiLayout;
import smilenotalive.ssgl.gui.GuiScrollArea;
import smilenotalive.ssgl.gui.GuiValue;

public final class CameraSettings {

    public enum RenderMode {
        FAST,
        BALANCED,
        QUALITY
    }

    private static final GuiConfig CONFIG =
        SSGL.config("mymod/camera.json");

    private static final GuiValue<Boolean> ENABLED =
        CONFIG.bool("enabled", true);

    private static final GuiValue<Boolean> FLASH =
        CONFIG.bool("flash", false);

    private static final GuiValue<String> FILENAME =
        CONFIG.string("filename", "screenshot");

    private static final GuiValue<Double> ZOOM =
        CONFIG.doubleValue("zoom", 1.0);

    private static final GuiValue<RenderMode> MODE =
        CONFIG.enumValue(
            "render_mode",
            RenderMode.class,
            RenderMode.BALANCED
        );

    public void open() {
        Gui gui = SSGL.create(Component.translatable("mymod.gui.camera"))
	        .contentWidth(320)
	        .spacing(8)
	        .boldTitle(true);

        Identifier cameraIcon =
            Identifier.fromNamespaceAndPath(
                "mymod",
                "textures/gui/camera.png"
            );

        gui.add(
            GuiScrollArea.vertical(220)
                .gap(10)

                .add(
                    GuiElement.label("General Settings")
                        .align(Alignment.CENTER)
                )

                .add(
                    GuiElement.toggle(
                        Component.translatable("mymod.gui.enabled"),
                        ENABLED
                    ).tooltip(
                        Component.translatable("mymod.gui.enabled.tooltip")
                    )
                )

                .add(
                    GuiLayout.horizontal()
                        .gap(8)

                        .add(
                            GuiElement.toggle("Flash", FLASH)
                                .tooltip("Enable camera flash")
                        )

                        .add(
                            GuiElement.stateButton(
                                "Render Mode",
                                MODE,
                                mode -> Component.translatable(
                                    "mymod.gui.mode."
                                        + mode.name().toLowerCase()
                                )
                            ).tooltip("Select rendering quality")
                        )
                )

                .add(
                    GuiElement.textField(
                        "Filename",
                        FILENAME
                    ).tooltip("Screenshot filename")
                )

                .add(
                    GuiElement.slider(
                        "Zoom",
                        1.0,
                        5.0,
                        0.1,
                        ZOOM
                    ).tooltip("Adjust camera zoom")
                )

                .add(
                    GuiElement.imageButton(
                        Component.translatable("mymod.gui.camera.narration"),
                        cameraIcon,
                        96,
                        64,
                        this::capturePhoto
                    )
                    .align(Alignment.CENTER)
                    .tooltip(
                        Component.translatable("mymod.gui.camera.tooltip")
                    )
                )
        );

        gui.add(
            GuiLayout.horizontal()
                .gap(8)

                .add(GuiElement.button("Apply", this::applySettings)
                    .tooltip("Apply camera settings"))

                .add(GuiElement.button("Save", () -> CONFIG.save())
                    .tooltip("Save settings to JSON"))

                .add(GuiElement.button("Close", gui::close))
        );

        gui.open(false);
    }

    private void capturePhoto() {
        // Capture a photo using your camera implementation.
    }

    private void applySettings() {
        // Apply the current values to your mod.
    }
}
```

The example uses a config file at `config/mymod/camera.json`.

Change the values as needed and use the Save button to write them to the file.
