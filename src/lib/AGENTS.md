# Architecture
- telegram-profile.ts shares pure identity formatting and constants with the main bot, preserving its behavior.
- tenant-menu.server.ts uses service-only tenant_profile_action with scoped member rows; message triggers snapshot labels and restrict private recipients, and history excludes private/removed rows.
- Publication helpers accept the existing server client to avoid concurrent dynamic-import deadlocks while preserving delivery behavior.
