# Header Alerts Card

An alert bell on the right side of the Home Assistant header. Alerts are shown
in a menu instead of directly in the toolbar. One configuration applies to
every view, including subviews.

![Header Alerts Card: alert bell with badge in the header and the opened alert menu](docs/example.png)

> This repository was renamed from `WackEarl/grok-header-cards` to
> `WackEarl/header-alerts-card`. GitHub redirects the old URL. See
> [Migrating from grok-header-cards](#migrating-from-grok-header-cards).

## Installation

### HACS (custom repository)

1. Open HACS and go to **Custom repositories** (three-dot menu).
2. Repository: `WackEarl/header-alerts-card`, category: **Dashboard**.
3. Download **Header Alerts Card** and clear the browser cache.

HACS adds the dashboard resource automatically (storage-mode dashboards).

### Manual

Copy `lovelace-header-cards.js` to `<config>/www/` and add a dashboard
resource (Settings → Dashboards → Resources), type **JavaScript module**:

```text
/local/lovelace-header-cards.js
```

## Configuration

Put the configuration in the raw config of the dashboard, not as a card on a
view:

```yaml
header_cards:
  labels:
    - alert
    - override
  tap_action: toggle
```

`labels` shows entities that carry one of these labels and are `on`, as chips
in the Mushroom style (like a `mushroom-chips-card` with entity chips in the
menu). Order: by label in the given order, newest change first within a label.

| Option | Default | Description |
| --- | --- | --- |
| `labels` | `[]` | Label names whose `on` entities are shown as chips. |
| `cards` | `[]` | Cards hosted in the menu, for example Mushroom via auto-entities. |
| `badges` | `[]` | Badges shown in the toolbar next to the bell. |
| `content_info` | `name` | Chip text: `name`, `state` or `none`. |
| `show_empty` | `false` | `true` shows "keine Alerts" when nothing is on. |
| `chip_style` | `mushroom` | `mushroom` or `list` for the old full-width rows. |
| `tap_action` | `toggle` | `toggle`, `more-info` or `none`. |
| `justify_content` | `right` | Position in the toolbar. |
| `replace_tabs` | `false` | Hide the view tabs in the header. |

Mushroom theme variables such as `--mush-chip-background`,
`--mush-chip-border-width`, `--mush-chip-border-color`,
`--mush-chip-box-shadow`, `--mush-chip-font-size` and
`--mush-chip-font-weight` apply as they do for Mushroom. Height, icon, radius
and padding follow hosted Mushroom chips (36 px, 18 px, 18 px, `0 8px`) and
can be changed with `--header-cards-chip-height`,
`--header-cards-chip-icon-size`, `--header-cards-chip-border-radius` and
`--header-cards-chip-padding`.

Hosted cards, for example Mushroom via auto-entities:

```yaml
header_cards:
  cards:
    - type: custom:auto-entities
      card:
        type: custom:mushroom-chips-card
      filter:
        include:
          - domain: input_boolean
            state: "on"
```

A tap toggles booleans. Sensors and other domains without toggle open the
more-info dialog.

A placed card `type: custom:header-cards` (or `type: custom:header-alerts-card`)
is only a fallback for a single view and only while the card is on that view.
For all views use the `header_cards` key in the raw config.

`?hc_perf=1` on the dashboard URL adds performance measurements for the
deferred mounting of hosted cards.

## Migrating from grok-header-cards

- **Repository:** GitHub redirects `WackEarl/grok-header-cards` to the new
  name, so an existing HACS entry keeps receiving updates.
- **Dashboard resource:** HACS stores plugin files under
  `/hacsfiles/<repository-name>/`. After the next HACS download the file is in
  `/hacsfiles/header-alerts-card/`. Update the resource URL:

  ```text
  old: /hacsfiles/grok-header-cards/lovelace-header-cards.js
  new: /hacsfiles/header-alerts-card/lovelace-header-cards.js
  ```

- **Card type:** unchanged. `type: custom:header-cards` keeps working and
  `type: custom:header-alerts-card` is accepted as an additional name. The
  dashboard key `header_cards` is unchanged.

## License

MIT
