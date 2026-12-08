# **Creative Inventory**

Creative tab placement is controlled by the addon.

For example:

```java
CreativeModeTabEvents.modifyOutputEvent(
        CreativeModeTabs.FUNCTIONAL_BLOCKS
).register(tab -> {
    tab.accept(
            OAK_DOOR_BELL_SWITCH.asItem()
    );
});
```

Advanced Door Bells does not decide where addon blocks appear.
