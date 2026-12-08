# **Skinveil API Documentation**

**Skinveil** provides a small client-side API for mods that want their own equipment to support Skinveil.

Your mod just registers its equipment with Skinveil, Skinveil creates the visibility setting and handles syncing it to other Skinveil clients, and your renderer just checks whether the equipment should be rendered.

You don't need to handle your own Skinveil config or networking.
