---
title: 组件 Token 参考
description: 组件级 CSS 变量的公开覆盖面
---

# 组件 Token 参考

这里列出每个组件根节点声明的 `--ud-<component>-*` 变量，它们是组件层的可覆盖接口。只改这些变量通常比覆盖具体选择器更稳定。

> 本页由 `pnpm tokens:docs` 从各组件的 `theme.css` 自动生成，请勿手动编辑。颜色请优先覆盖语义 token，组件变量用于尺寸、间距和状态微调。

## Anchor

| Token | 默认值 |
| --- | --- |
| `--ud-anchor-width` | `200px` |
| `--ud-anchor-max-width` | `400px` |
| `--ud-anchor-gap` | `24px` |
| `--ud-anchor-row-gap` | `8px` |
| `--ud-anchor-indent` | `16px` |
| `--ud-anchor-locator` | `3px` |
| `--ud-anchor-text-gap` | `20px` |

## Avatar

| Token | 默认值 |
| --- | --- |
| `--ud-avatar-size` | `32px` |
| `--ud-avatar-tone` | `var(--ud-color-brand)` |
| `--ud-avatar-fill` | `var(--ud-avatar-tone)` |
| `--ud-avatar-color` | `var(--ud-color-text-inverse)` |
| `--ud-avatar-inner` | `0 0 0 0 transparent` |
| `--ud-avatar-ring` | `0 0 0 0 transparent` |

## Bottom Tabs

| Token | 默认值 |
| --- | --- |
| `--ud-bottom-tabs-height` | `56px` |

## Button

| Token | 默认值 |
| --- | --- |
| `--ud-button-height` | `var(--ud-control-height-md)` |
| `--ud-button-padding-inline` | `var(--ud-space-4)` |
| `--ud-button-radius` | `var(--ud-radius-s)` |
| `--ud-button-font-size` | `var(--ud-font-size-body)` |
| `--ud-button-line-height` | `var(--ud-line-body)` |
| `--ud-button-font-weight` | `var(--ud-font-weight-regular)` |
| `--ud-button-bg` | `transparent` |
| `--ud-button-bg-hover` | `var(--ud-button-bg)` |
| `--ud-button-bg-active` | `var(--ud-button-bg)` |
| `--ud-button-color` | `var(--ud-color-text)` |
| `--ud-button-color-hover` | `var(--ud-button-color)` |
| `--ud-button-color-active` | `var(--ud-button-color)` |
| `--ud-button-border-color` | `transparent` |
| `--ud-button-focus-ring` | `var(--ud-color-focus-ring)` |
| `--ud-button-spinner-color` | `currentColor` |
| `--ud-button-icon-size` | `var(--ud-icon-size-xs)` |
| `--ud-button-gap` | `6px` |

## Card

| Token | 默认值 |
| --- | --- |
| `--ud-card-padding` | `var(--ud-space-4)` |
| `--ud-card-gap` | `12px` |
| `--ud-card-radius` | `var(--ud-radius-s)` |
| `--ud-card-bg` | `var(--ud-color-bg-surface)` |
| `--ud-card-border` | `var(--ud-color-border-card)` |
| `--ud-card-ring` | `var(--ud-card-border)` |
| `--ud-card-inset` | `0px` |
| `--ud-card-shadow` | `0 0 transparent` |
| `--ud-card-title-font-size` | `var(--ud-font-size-h4)` |
| `--ud-card-title-line-height` | `var(--ud-line-h4)` |
| `--ud-card-title-color` | `var(--ud-color-text)` |
| `--ud-card-body-font-size` | `var(--ud-font-size-body)` |
| `--ud-card-body-line-height` | `var(--ud-line-body)` |
| `--ud-card-body-color` | `var(--ud-color-text)` |
| `--ud-card-subtitle-font-size` | `var(--ud-font-size-body-sm)` |
| `--ud-card-subtitle-line-height` | `var(--ud-line-body-sm)` |
| `--ud-card-subtitle-color` | `var(--ud-color-text-secondary)` |

## Carousel

| Token | 默认值 |
| --- | --- |
| `--ud-carousel-height` | `240px` |
| `--ud-carousel-arrow-size` | `32px` |

## Cascader

| Token | 默认值 |
| --- | --- |
| `--ud-cascader-height` | `var(--ud-control-height-md)` |
| `--ud-cascader-radius` | `var(--ud-radius-s)` |
| `--ud-cascader-border` | `var(--ud-color-border)` |
| `--ud-cascader-border-hover` | `var(--ud-color-brand)` |
| `--ud-cascader-field-min-width` | `240px` |
| `--ud-cascader-field-max-width` | `600px` |
| `--ud-cascader-field-max` | `188px` |
| `--ud-cascader-column` | `160px` |
| `--ud-cascader-column-max` | `320px` |
| `--ud-cascader-panel-max` | `720px` |
| `--ud-cascader-option-height` | `var(--ud-control-height-md)` |
| `--ud-cascader-tag-height` | `var(--ud-control-height-xs)` |
| `--ud-cascader-tag-bg` | `var(--ud-color-text-a10)` |
| `--ud-cascader-arrow-size` | `16px` |
| `--ud-cascader-clear-size` | `12px` |
| `--ud-cascader-tag-close-size` | `11px` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |

## Checkbox

| Token | 默认值 |
| --- | --- |
| `--ud-checkbox-size` | `16px` |
| `--ud-checkbox-radius` | `var(--ud-radius-xs)` |
| `--ud-checkbox-gap` | `8px` |
| `--ud-checkbox-line` | `var(--ud-line-body)` |
| `--ud-checkbox-border` | `var(--ud-color-icon-tertiary)` |
| `--ud-checkbox-bg` | `var(--ud-color-bg-surface)` |
| `--ud-checkbox-mark` | `var(--ud-color-text-inverse)` |
| `--ud-checkbox-color` | `var(--ud-color-text)` |

## Collapse

| Token | 默认值 |
| --- | --- |
| `--ud-collapse-select-bg` | `var(--ud-color-brand-a8)` |
| `--ud-collapse-icon-hit` | `24px` |

## Color Picker

| Token | 默认值 |
| --- | --- |
| `--ud-color-picker-height` | `var(--ud-control-height-md)` |
| `--ud-color-picker-gap` | `8px` |
| `--ud-color-picker-chip` | `16px` |
| `--ud-color-picker-panel-padding` | `var(--ud-space-4)` |
| `--ud-color-picker-swatch` | `20px` |
| `--ud-color-picker-swatch-gap` | `8px` |
| `--ud-color-picker-radius` | `var(--ud-radius-s)` |
| `--ud-color-picker-border` | `var(--ud-color-border)` |
| `--ud-color-picker-custom-width` | `236px` |
| `--ud-color-picker-custom-padding` | `18px` |
| `--ud-color-picker-area-width` | `200px` |
| `--ud-color-picker-area-height` | `128px` |
| `--ud-color-picker-hue-size` | `26px` |
| `--ud-color-picker-field-height` | `26px` |
| `--ud-color-picker-hover-ring` | `var(--ud-color-focus-ring)` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |

## Command Palette

| Token | 默认值 |
| --- | --- |
| `--ud-command-palette-offset` | `12vh` |
| `--ud-command-palette-width` | `560px` |

## Container

| Token | 默认值 |
| --- | --- |
| `--ud-container-max-width` | `1200px` |
| `--ud-container-padding` | `var(--ud-space-7)` |

## Date Picker

| Token | 默认值 |
| --- | --- |
| `--ud-date-picker-height` | `var(--ud-control-height-md)` |
| `--ud-date-picker-min-width` | `240px` |
| `--ud-date-picker-max-width` | `600px` |
| `--ud-date-picker-padding-inline` | `var(--ud-space-4)` |
| `--ud-date-picker-radius` | `var(--ud-radius-s)` |
| `--ud-date-picker-bg` | `var(--ud-color-bg-surface)` |
| `--ud-date-picker-border` | `var(--ud-color-border)` |
| `--ud-date-picker-border-hover` | `var(--ud-color-brand)` |
| `--ud-date-picker-border-focus` | `var(--ud-color-brand)` |
| `--ud-date-picker-color` | `var(--ud-color-text)` |
| `--ud-date-picker-placeholder` | `var(--ud-color-text-placeholder)` |
| `--ud-date-picker-icon-color` | `var(--ud-color-text-secondary)` |
| `--ud-date-picker-icon-size` | `var(--ud-icon-size-xs)` |
| `--ud-date-picker-clear-size` | `12px` |
| `--ud-date-picker-font-size` | `var(--ud-font-size-body)` |
| `--ud-date-picker-line-height` | `var(--ud-line-body)` |
| `--ud-date-picker-label-gap` | `8px` |
| `--ud-date-picker-message-gap` | `2px` |
| `--ud-date-picker-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-date-picker-required-color` | `var(--ud-color-danger)` |

## Divider

| Token | 默认值 |
| --- | --- |
| `--ud-divider-color` | `var(--ud-color-divider)` |
| `--ud-divider-text-color` | `var(--ud-color-text-secondary)` |
| `--ud-divider-gap` | `var(--ud-space-4)` |

## Dock

| Token | 默认值 |
| --- | --- |
| `--ud-dock-item-size` | `var(--ud-control-height-xl)` |
| `--ud-dock-icon-size` | `var(--ud-icon-size-md)` |
| `--ud-dock-gap` | `var(--ud-space-2)` |
| `--ud-dock-padding` | `var(--ud-space-2)` |
| `--ud-dock-offset` | `var(--ud-space-5)` |

## Empty

| Token | 默认值 |
| --- | --- |
| `--ud-empty-image-size` | `120px` |
| `--ud-empty-gap` | `8px` |
| `--ud-empty-description-max` | `250px` |

## Form

| Token | 默认值 |
| --- | --- |
| `--ud-form-gap` | `28px` |
| `--ud-form-label-width` | `120px` |
| `--ud-form-label-gap` | `16px` |
| `--ud-form-message-gap` | `2px` |
| `--ud-form-label-color` | `var(--ud-color-text)` |
| `--ud-form-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-form-error-color` | `var(--ud-color-danger)` |

## Imageviewer

| Token | 默认值 |
| --- | --- |
| `--ud-imageviewer-mask` | `rgb(0 0 0 / 80%)` |
| `--ud-imageviewer-toolbar` | `56px` |
| `--ud-imageviewer-gap` | `8px` |
| `--ud-imageviewer-icon` | `16px` |

## Indicator

| Token | 默认值 |
| --- | --- |
| `--ud-indicator-bg` | `var(--ud-color-danger)` |
| `--ud-indicator-offset-x` | `0px` |
| `--ud-indicator-offset-y` | `0px` |

## Input

| Token | 默认值 |
| --- | --- |
| `--ud-input-height` | `var(--ud-control-height-md)` |
| `--ud-input-min-width` | `240px` |
| `--ud-input-max-width` | `600px` |
| `--ud-input-padding-inline` | `var(--ud-space-4)` |
| `--ud-input-radius` | `var(--ud-radius-s)` |
| `--ud-input-bg` | `var(--ud-color-bg-surface)` |
| `--ud-input-border-color` | `var(--ud-color-border)` |
| `--ud-input-border-color-hover` | `var(--ud-color-brand)` |
| `--ud-input-border-color-focus` | `var(--ud-color-brand)` |
| `--ud-input-color` | `var(--ud-color-text)` |
| `--ud-input-placeholder` | `var(--ud-color-text-placeholder)` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |
| `--ud-input-affix-gap` | `8px` |
| `--ud-input-affix-text-gap` | `8px` |
| `--ud-input-icon-size` | `var(--ud-icon-size-xs)` |
| `--ud-input-addon-min-width` | `70px` |
| `--ud-input-addon-max-width` | `300px` |
| `--ud-input-field-min-width` | `120px` |
| `--ud-input-addon-bg` | `var(--ud-color-fill-disabled)` |
| `--ud-input-addon-color` | `var(--ud-color-text)` |
| `--ud-input-divider` | `var(--ud-color-border)` |
| `--ud-input-font-size` | `var(--ud-font-size-body)` |
| `--ud-input-line-height` | `var(--ud-line-body)` |
| `--ud-input-clear-size` | `12px` |
| `--ud-input-step-icon-size` | `10px` |

## Keyboard Key

| Token | 默认值 |
| --- | --- |
| `--ud-keyboard-key-height` | `var(--ud-control-height-xs)` |
| `--ud-keyboard-key-min-width` | `24px` |
| `--ud-keyboard-key-padding` | `6px` |
| `--ud-keyboard-key-font-size` | `var(--ud-font-size-caption)` |

## Knob

| Token | 默认值 |
| --- | --- |
| `--ud-knob-size` | `80px` |
| `--ud-knob-track` | `var(--ud-color-border-muted)` |
| `--ud-knob-fill` | `var(--ud-color-brand)` |
| `--ud-knob-stroke-width` | `8` |
| `--ud-knob-value-color` | `var(--ud-color-text)` |

## Listbox

| Token | 默认值 |
| --- | --- |
| `--ud-listbox-width` | `240px` |
| `--ud-listbox-max-height` | `280px` |
| `--ud-listbox-row-height` | `var(--ud-control-height-md)` |

## Mockup

| Token | 默认值 |
| --- | --- |
| `--ud-mockup-radius` | `var(--ud-radius-m)` |
| `--ud-mockup-bg` | `var(--ud-color-bg-surface)` |
| `--ud-mockup-frame` | `var(--ud-color-border-card)` |
| `--ud-mockup-chrome-bg` | `var(--ud-color-bg-2)` |
| `--ud-mockup-chrome-height` | `var(--ud-control-height-md)` |
| `--ud-mockup-width` | `auto` |
| `--ud-mockup-screen-height` | `240px` |

## Navigation Menu

| Token | 默认值 |
| --- | --- |
| `--ud-navigation-menu-height` | `56px` |
| `--ud-navigation-menu-padding` | `var(--ud-space-7)` |
| `--ud-navigation-menu-brand-gap` | `40px` |
| `--ud-navigation-menu-tab-gap` | `32px` |
| `--ud-navigation-menu-label-max` | `320px` |
| `--ud-navigation-menu-indicator` | `3px` |
| `--ud-navigation-menu-panel` | `200px` |

## Notice

| Token | 默认值 |
| --- | --- |
| `--ud-notice-bg` | `var(--ud-color-info-subtle)` |
| `--ud-notice-icon` | `var(--ud-color-brand)` |
| `--ud-notice-content-max-width` | `none` |

## Notification

| Token | 默认值 |
| --- | --- |
| `--ud-notification-stripe` | `var(--ud-color-brand)` |

## Panel Splitter

| Token | 默认值 |
| --- | --- |
| `--ud-panel-splitter-ratio` | `50%` |
| `--ud-panel-splitter-handle-size` | `var(--ud-space-3)` |
| `--ud-panel-splitter-line` | `var(--ud-color-divider)` |
| `--ud-panel-splitter-line-active` | `var(--ud-color-brand)` |

## Password Indicator

| Token | 默认值 |
| --- | --- |
| `--ud-password-indicator-active` | `var(--ud-color-danger)` |

## Progress

| Token | 默认值 |
| --- | --- |
| `--ud-progress-height` | `4px` |
| `--ud-progress-color` | `var(--ud-color-brand)` |
| `--ud-progress-track` | `var(--ud-color-border-card)` |

## Qr Code

| Token | 默认值 |
| --- | --- |
| `--ud-qr-code-color` | `var(--ud-color-text)` |
| `--ud-qr-code-bg` | `var(--ud-color-bg-surface)` |

## Radio

| Token | 默认值 |
| --- | --- |
| `--ud-radio-size` | `16px` |
| `--ud-radio-gap` | `8px` |
| `--ud-radio-line` | `var(--ud-line-body)` |
| `--ud-radio-border` | `var(--ud-color-icon-tertiary)` |
| `--ud-radio-bg` | `var(--ud-color-bg-surface)` |
| `--ud-radio-dot` | `var(--ud-color-text-inverse)` |
| `--ud-radio-color` | `var(--ud-color-text)` |

## Rate

| Token | 默认值 |
| --- | --- |
| `--ud-rate-item` | `32px` |
| `--ud-rate-gap` | `16px` |
| `--ud-rate-icon` | `28px` |
| `--ud-rate-icon-active` | `32px` |
| `--ud-rate-text-gap` | `12px` |
| `--ud-rate-idle` | `var(--ud-color-border-muted)` |
| `--ud-rate-active` | `var(--ud-yellow-500)` |
| `--ud-rate-disabled` | `var(--ud-color-text-disabled)` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |

## Rich Text Editor

| Token | 默认值 |
| --- | --- |
| `--ud-rte-min-height` | `160px` |
| `--ud-rte-border` | `var(--ud-color-border)` |

## Scroll Bar

| Token | 默认值 |
| --- | --- |
| `--ud-scrollbar-track` | `11px` |
| `--ud-scrollbar-thumb` | `7px` |
| `--ud-scrollbar-padding` | `2px` |
| `--ud-scrollbar-min` | `24px` |
| `--ud-scrollbar-normal` | `var(--ud-color-text-a30)` |
| `--ud-scrollbar-hover` | `var(--ud-color-text-a50)` |
| `--ud-scrollbar-pressed` | `var(--ud-color-text-a60)` |
| `--ud-scrollbar-border` | `transparent` |

## Scroll Top

| Token | 默认值 |
| --- | --- |
| `--ud-scroll-top-size` | `40px` |
| `--ud-scroll-top-icon-size` | `var(--ud-icon-size-sm)` |

## Select

| Token | 默认值 |
| --- | --- |
| `--ud-select-height` | `var(--ud-control-height-md)` |
| `--ud-select-tag-height` | `var(--ud-control-height-xs)` |
| `--ud-select-min-width` | `240px` |
| `--ud-select-max-width` | `600px` |
| `--ud-select-padding-inline` | `var(--ud-space-4)` |
| `--ud-select-radius` | `var(--ud-radius-s)` |
| `--ud-select-border-color` | `var(--ud-color-border)` |
| `--ud-select-border-color-hover` | `var(--ud-color-brand)` |
| `--ud-select-bg` | `var(--ud-color-bg-surface)` |
| `--ud-select-color` | `var(--ud-color-text)` |
| `--ud-select-placeholder` | `var(--ud-color-text-placeholder)` |
| `--ud-select-label-gap` | `8px` |
| `--ud-select-message-gap` | `2px` |
| `--ud-select-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-select-required-color` | `var(--ud-color-danger)` |
| `--ud-input-label-gap` | `var(--ud-select-label-gap)` |
| `--ud-input-required-color` | `var(--ud-select-required-color)` |
| `--ud-select-tag-gap` | `4px` |
| `--ud-select-tag-pad` | `3px` |
| `--ud-select-menu-gap` | `4px` |
| `--ud-select-menu-min-width` | `120px` |
| `--ud-select-menu-max-width` | `420px` |
| `--ud-select-menu-max-height` | `246px` |
| `--ud-select-tag-max-height` | `188px` |
| `--ud-select-tag-bg` | `var(--ud-color-fill-secondary)` |
| `--ud-select-tag-bg-hover` | `var(--ud-color-fill-secondary-hover)` |
| `--ud-select-option-bg-active` | `var(--ud-color-fill-tertiary)` |
| `--ud-select-font-size` | `var(--ud-font-size-body)` |
| `--ud-select-line-height` | `var(--ud-line-body)` |
| `--ud-select-arrow-size` | `16px` |
| `--ud-select-clear-size` | `12px` |
| `--ud-select-tag-padding-inline` | `6px` |
| `--ud-select-tag-close-size` | `10px` |

## Select Button

| Token | 默认值 |
| --- | --- |
| `--ud-select-button-height` | `var(--ud-control-height-md)` |
| `--ud-select-button-font` | `var(--ud-font-size-body)` |
| `--ud-select-button-line` | `var(--ud-line-body)` |
| `--ud-select-button-padding` | `var(--ud-space-4)` |
| `--ud-select-button-gap` | `var(--ud-space-2)` |
| `--ud-select-button-icon` | `var(--ud-icon-size-xs)` |

## Signature Pad

| Token | 默认值 |
| --- | --- |
| `--ud-signature-pad-height` | `180px` |

## Slider

| Token | 默认值 |
| --- | --- |
| `--ud-slider-height` | `var(--ud-control-height-md)` |
| `--ud-slider-rail` | `4px` |
| `--ud-slider-thumb` | `16px` |
| `--ud-slider-thumb-hit` | `20px` |
| `--ud-slider-thumb-border` | `var(--ud-border-width)` |
| `--ud-slider-mark-dot` | `8px` |
| `--ud-slider-label-gap` | `12px` |
| `--ud-slider-rail-color` | `var(--ud-color-border-muted)` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |
| `--ud-slider-error-color` | `var(--ud-color-danger)` |
| `--ud-slider-fill-color` | `var(--ud-color-brand)` |
| `--ud-slider-thumb-color` | `var(--ud-color-white)` |
| `--ud-slider-thumb-ring` | `var(--ud-color-border)` |
| `--ud-slider-mark-dot-ring` | `var(--ud-color-border)` |

## Speed Dial

| Token | 默认值 |
| --- | --- |
| `--ud-speed-dial-size` | `var(--ud-control-height-xl)` |
| `--ud-speed-dial-action-size` | `var(--ud-control-height-lg)` |
| `--ud-speed-dial-icon-size` | `var(--ud-icon-size-md)` |
| `--ud-speed-dial-action-icon-size` | `var(--ud-icon-size-xs)` |
| `--ud-speed-dial-gap` | `var(--ud-space-3)` |
| `--ud-speed-dial-offset` | `var(--ud-space-5)` |

## Spin

| Token | 默认值 |
| --- | --- |
| `--ud-spin-size` | `24px` |
| `--ud-spin-color` | `var(--ud-color-brand)` |
| `--ud-spin-gap` | `4px` |

## Stepper

| Token | 默认值 |
| --- | --- |
| `--ud-stepper-width` | `160px` |
| `--ud-stepper-height` | `var(--ud-control-height-md)` |
| `--ud-stepper-btn-width` | `40px` |
| `--ud-stepper-radius` | `var(--ud-radius-s)` |
| `--ud-stepper-icon-size` | `var(--ud-icon-size-xs)` |
| `--ud-stepper-font-size` | `var(--ud-font-size-body)` |
| `--ud-stepper-line-height` | `var(--ud-line-body)` |
| `--ud-stepper-bg` | `var(--ud-color-bg-surface)` |
| `--ud-stepper-border` | `var(--ud-color-border-strong)` |
| `--ud-stepper-color` | `var(--ud-color-text)` |
| `--ud-stepper-btn-color` | `var(--ud-color-icon-secondary)` |
| `--ud-stepper-btn-active-color` | `var(--ud-color-brand)` |
| `--ud-stepper-btn-hover-bg` | `var(--ud-color-brand-subtle-weak)` |
| `--ud-stepper-btn-pressed-bg` | `var(--ud-color-brand-subtle-strong)` |
| `--ud-stepper-disabled-bg` | `var(--ud-color-fill-disabled)` |
| `--ud-stepper-disabled-color` | `var(--ud-color-icon-tertiary)` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |

## Switch

| Token | 默认值 |
| --- | --- |
| `--ud-switch-width` | `40px` |
| `--ud-switch-height` | `22px` |
| `--ud-switch-knob` | `18px` |
| `--ud-switch-inset` | `2px` |
| `--ud-switch-spinner` | `11px` |
| `--ud-switch-track` | `var(--ud-color-border)` |
| `--ud-switch-knob-bg` | `var(--ud-color-white)` |
| `--ud-switch-knob-shadow` | `var(--ud-shadow-down-s1)` |
| `--ud-switch-spinner-color` | `var(--ud-color-text-disabled)` |
| `--ud-switch-focus-ring` | `var(--ud-color-focus-ring)` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |

## Table

| Token | 默认值 |
| --- | --- |
| `--ud-table-padding-y` | `12px` |
| `--ud-table-padding-x` | `12px` |
| `--ud-table-border-color` | `var(--ud-color-text-a15)` |
| `--ud-table-header-color` | `var(--ud-color-text-secondary)` |
| `--ud-table-text-color` | `var(--ud-color-text)` |
| `--ud-table-hover-bg` | `var(--ud-color-bg-2)` |
| `--ud-table-striped-bg` | `var(--ud-color-bg-2)` |
| `--ud-table-group-hover-bg` | `var(--ud-color-fill-secondary)` |
| `--ud-table-nested-bg` | `var(--ud-color-bg-2)` |
| `--ud-table-font-size` | `var(--ud-font-size-body)` |

## Tabs

| Token | 默认值 |
| --- | --- |
| `--ud-tabs-font-size` | `var(--ud-font-size-body)` |
| `--ud-tabs-line-height` | `var(--ud-line-body)` |
| `--ud-tabs-gap` | `28px` |
| `--ud-tabs-bottom` | `12px` |
| `--ud-tabs-indicator-height` | `3px` |
| `--ud-tabs-indicator-radius` | `1.5px` |
| `--ud-tabs-color` | `var(--ud-color-text)` |
| `--ud-tabs-color-active` | `var(--ud-color-brand)` |
| `--ud-tabs-color-disabled` | `var(--ud-color-text-disabled)` |
| `--ud-tabs-divider` | `var(--ud-color-divider)` |
| `--ud-tabs-focus-ring` | `var(--ud-color-focus-ring)` |

## Tag

| Token | 默认值 |
| --- | --- |
| `--ud-tag-height` | `16px` |
| `--ud-tag-padding-inline` | `4px` |
| `--ud-tag-gap` | `2px` |
| `--ud-tag-font-size` | `var(--ud-font-size-label)` |
| `--ud-tag-line-height` | `var(--ud-line-label)` |
| `--ud-tag-font-weight` | `var(--ud-font-weight-regular)` |
| `--ud-tag-icon-size` | `12px` |
| `--ud-tag-close-size` | `8px` |
| `--ud-tag-bg` | `var(--ud-color-text-a10)` |
| `--ud-tag-bg-hover` | `var(--ud-tag-bg)` |
| `--ud-tag-bg-active` | `var(--ud-tag-bg)` |
| `--ud-tag-color` | `var(--ud-color-text)` |
| `--ud-tag-solid` | `var(--ud-color-text)` |

## Time Picker

| Token | 默认值 |
| --- | --- |
| `--ud-time-picker-height` | `var(--ud-control-height-md)` |
| `--ud-time-picker-min-width` | `240px` |
| `--ud-time-picker-max-width` | `600px` |
| `--ud-time-picker-padding-inline` | `var(--ud-space-4)` |
| `--ud-time-picker-radius` | `var(--ud-radius-s)` |
| `--ud-time-picker-bg` | `var(--ud-color-bg-surface)` |
| `--ud-time-picker-border` | `var(--ud-color-border)` |
| `--ud-time-picker-border-hover` | `var(--ud-color-brand)` |
| `--ud-time-picker-border-focus` | `var(--ud-color-brand)` |
| `--ud-time-picker-color` | `var(--ud-color-text)` |
| `--ud-time-picker-placeholder` | `var(--ud-color-text-placeholder)` |
| `--ud-time-picker-icon-color` | `var(--ud-color-text-secondary)` |
| `--ud-time-picker-icon-size` | `var(--ud-icon-size-xs)` |
| `--ud-time-picker-clear-size` | `12px` |
| `--ud-time-picker-font-size` | `var(--ud-font-size-body)` |
| `--ud-time-picker-line-height` | `var(--ud-line-body)` |
| `--ud-time-picker-label-gap` | `8px` |
| `--ud-time-picker-message-gap` | `2px` |
| `--ud-time-picker-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-time-picker-required-color` | `var(--ud-color-danger)` |
| `--ud-time-picker-panel-width` | `240px` |
| `--ud-time-picker-panel-pad` | `8px` |
| `--ud-time-picker-option-height` | `var(--ud-control-height-md)` |
| `--ud-time-picker-option-radius` | `var(--ud-radius-xs)` |
| `--ud-time-picker-option-hover` | `var(--ud-color-fill-tertiary)` |
| `--ud-time-picker-option-selected` | `var(--ud-color-brand-subtle)` |
| `--ud-time-picker-option-selected-color` | `var(--ud-color-brand-text)` |
| `--ud-time-picker-option-disabled` | `var(--ud-color-text-disabled)` |
| `--ud-time-picker-column-label` | `var(--ud-color-text-secondary)` |

## Timeline

| Token | 默认值 |
| --- | --- |
| `--ud-timeline-gap` | `24px` |
| `--ud-timeline-rail` | `8px` |
| `--ud-timeline-content-gap` | `12px` |
| `--ud-timeline-dot` | `8px` |
| `--ud-timeline-line` | `1px` |
| `--ud-timeline-badge` | `16px` |
| `--ud-timeline-dot-color` | `var(--ud-color-text-disabled)` |
| `--ud-timeline-line-color` | `var(--ud-color-text-disabled)` |
| `--ud-timeline-title-color` | `var(--ud-color-text)` |
| `--ud-timeline-time-color` | `var(--ud-color-text-secondary)` |

## Toast

| Token | 默认值 |
| --- | --- |
| `--ud-toast-border` | `var(--ud-color-brand)` |
| `--ud-toast-bg` | `var(--ud-color-info-subtle)` |
| `--ud-toast-icon` | `var(--ud-color-brand)` |

## Tour

| Token | 默认值 |
| --- | --- |
| `--ud-tour-width` | `320px` |

## Transfer

| Token | 默认值 |
| --- | --- |
| `--ud-transfer-height` | `320px` |
| `--ud-transfer-row` | `32px` |
| `--ud-transfer-gap` | `8px` |
| `--ud-transfer-radius` | `var(--ud-radius-m)` |

## Tree Select

| Token | 默认值 |
| --- | --- |
| `--ud-tree-select-height` | `var(--ud-control-height-md)` |
| `--ud-tree-select-radius` | `var(--ud-radius-s)` |
| `--ud-tree-select-border` | `var(--ud-color-border)` |
| `--ud-tree-select-border-hover` | `var(--ud-color-brand)` |
| `--ud-tree-select-field-max` | `188px` |
| `--ud-tree-select-field-min-width` | `240px` |
| `--ud-tree-select-field-max-width` | `600px` |
| `--ud-tree-select-panel-max` | `256px` |
| `--ud-tree-select-panel-max-width` | `420px` |
| `--ud-tree-select-tag-height` | `var(--ud-control-height-xs)` |
| `--ud-tree-select-tag-gap` | `4px` |
| `--ud-tree-select-tag-padding-inline` | `6px` |
| `--ud-tree-select-tag-close-size` | `11px` |
| `--ud-tree-select-arrow-size` | `16px` |
| `--ud-tree-select-clear-size` | `12px` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-tree-select-row` | `32px` |
| `--ud-tree-select-indent` | `16px` |

## Upload

| Token | 默认值 |
| --- | --- |
| `--ud-upload-row` | `60px` |
| `--ud-upload-thumb` | `80px` |
| `--ud-upload-drop-height` | `156px` |
| `--ud-upload-drop-padding` | `40px` |
| `--ud-upload-gap` | `8px` |
| `--ud-upload-radius` | `var(--ud-radius-m)` |
| `--ud-upload-border` | `var(--ud-color-border)` |
| `--ud-upload-bg` | `var(--ud-color-bg-surface)` |
| `--ud-input-label-gap` | `8px` |
| `--ud-input-message-gap` | `2px` |
| `--ud-input-message-color` | `var(--ud-color-text-secondary)` |
| `--ud-input-required-color` | `var(--ud-color-danger)` |

## Virtual Scroller

| Token | 默认值 |
| --- | --- |
| `--ud-virtual-scroller-height` | `300px` |

## Watermark

| Token | 默认值 |
| --- | --- |
| `--ud-watermark-color` | `var(--ud-color-text-a10)` |
| `--ud-watermark-z-index` | `9` |
