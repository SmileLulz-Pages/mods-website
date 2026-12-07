# **SSCL API Documentation**

**SSCL (Smile's Simple Config Library)** is a small TOML config library for Fabric mods.

It is made to keep config creation simple. No huge config system, no unnecessary features, just the simple and necessary features.

It supports boolean, integer, double, string, enum, and list values.

Config values can also notify the owning mod when their values change, allowing the mod to react however it needs.

SSCL also supports Mod Menu out of the box. So you don't need to add Mod Menu codes in your mods at all.

A mod can use multiple independent config files, and SSCL provides optional Mod Menu support for editing them.

## Example Project

Here's my [Simple TPP](https://codeberg.org/SmileLulz-Mods/Simple-TPP) mod project repository for example. It's a very simple mod, which doesn't use all the features of SSCL.

> Don't work on this project, this mod has officially been published. Use this only for learning.
