# Superset Patches

Core Superset changes this extension depends on that aren't upstream yet.

Nothing is required beyond `apache/superset` `master` any more. The earlier
dependency on the `feat/extensions-notifications-poc` branch
([#44101](https://github.com/apache/superset/pull/44101)) is gone: what the
extension used from it landed through other PRs.

| Used here | Where it comes from |
| --- | --- |
| Extension page at `views.PAGE_LOCATION` (`/extensions/pages/<id>`), gated on `{ classPermissionName, methodPermissionName }` | `master`, [#45522](https://github.com/apache/superset/pull/45522) |
| `page` item at `menus.SETTINGS_MENU_LOCATION`, in the `Manage` section | `master`, #45522 |
| Toasts: `toasts.addInfoToast` / `addSuccessToast` / `addWarningToast` / `addDangerToast` | [#46014](https://github.com/apache/superset/pull/46014), open. `src/toast.ts` checks for the namespace at call time and falls back to antd's `notification` without it. |

Once #46014 merges, the fallback in `src/toast.ts` can go, and this directory
with it.
