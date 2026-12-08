# **Block Properties**

The addon has full control over the block's normal Minecraft properties.

For example:

```java
BlockBehaviour.Properties.of()
        .strength(2.0F)
        .sound(SoundType.METAL)
        .noOcclusion()
```

Advanced Door Bells does not replace these properties.

This means an addon can make its doorbell block:

- Wooden
- Stone
- Metal
- Decorative
- Transparent
- Strong or fragile
- Or anything else supported by normal Minecraft block properties
