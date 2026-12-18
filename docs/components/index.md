---
title: 组件
description: 按飞书 Universe Design 规范实现的 Universe UI 组件。
---

# 组件总览

组件按设计规范的分类组织：基础、数据录入、数据显示、导航和反馈。文档按页面逐个补齐，每个页面都包含实时示例、源码和手写 API 表。

## 基础

| 组件 | 说明 |
| --- | --- |
| [Icon 图标](/components/icon) | IconPark 图标与尺寸 |
| [Divider 分割线](/components/divider) | 横向 / 纵向分割线与文案 |
| [Container 容器](/components/container) | 限制最大宽度并居中 |
| [Stack 堆叠](/components/stack) | 将多个元素叠加在同一区域 |
| [KeyboardKey 键盘按键](/components/keyboard-key) | 展示按键与快捷键组合 |
| [ScrollTop 回到顶部](/components/scroll-top) | 滚动后出现的返回顶部按钮 |
| [QrCode 二维码](/components/qr-code) | SVG 二维码生成与展示 |
| [Watermark 水印](/components/watermark) | 内容上方的重复文字水印 |
| [Mockup 窗口容器](/components/mockup) | 浏览器、代码、手机与窗口外框 |
| [PanelSplitter 面板分割](/components/panel-splitter) | 拖拽调整两个面板比例 |
| [Swap 切换显示](/components/swap) | 按状态切换两个元素的可见性 |
| [Indicator 指示标记](/components/indicator) | 在元素角落放置圆点、数字或自定义标记 |

## 数据录入

| 组件 | 说明 |
| --- | --- |
| [Button 按钮](/components/button) | 基础按钮、按钮组、分裂按钮、图标和尺寸 |
| [Input 输入框](/components/input) | 文本、数字、多行、验证码输入与输入组 |
| [AutoComplete 自动补全](/components/auto-complete) | 输入关键词过滤候选列表 |
| [InputMask 输入掩码](/components/input-mask) | 按模板格式化输入 |
| [InputChips 标签输入](/components/input-chips) | 回车或分隔符生成多个标签 |
| [OtpInput 一次性密码输入](/components/otp-input) | 多格验证码输入、分隔符与粘贴 |
| [RichTextEditor 富文本编辑器](/components/rich-text-editor) | 所见即所得富文本输入与格式工具栏 |
| [ToggleButton 切换按钮](/components/toggle-button) | 切换布尔状态的按钮 |
| [PasswordIndicator 密码强度](/components/password-indicator) | 实时评估并展示密码强度 |
| [Form 表单](/components/form) | 规则校验、字段布局、校验时机与错误展示 |
| [DatePicker 日期选择器](/components/date-picker) | 单日期、月份、年份与日期范围 |
| [Calendar 日历](/components/calendar) | 独立月历网格与日期选择 |
| [TimePicker 时间选择器](/components/time-picker) | 时分合并、独立时分秒、12 小时制 |
| [Select 选择器](/components/select) | 单选、多选、搜索与状态 |
| [SelectButton 选择按钮](/components/select-button) | 单选 / 多选按钮组与方向键 |
| [Cascader 级联选择](/components/cascader) | 基础 / 任意级、单选 / 多选与全路径回显 |
| [TreeSelect 树选择](/components/tree-select) | 基础 / 勾选型、单选 / 多选、搜索与已选层级回显 |
| [Transfer 穿梭框](/components/transfer) | 双栏穿梭、搜索、全选、清空与已选项移除 |
| [Checkbox 多选框](/components/checkbox) | 独立选项与多选框组 |
| [Radio 单选框](/components/radio) | 单选组与按钮样式 |
| [Switch 开关](/components/switch) | 布尔状态切换 |
| [Slider 滑块](/components/slider) | 单滑块、双滑块、竖向与节点 |
| [Rate 评分](/components/rate) | 星级评分、半星、即时提示与自定义图标 |
| [Stepper 步进器](/components/stepper) | 整数增减、边界禁用、步长与长按 |
| [Knob 旋钮](/components/knob) | 拖动或键盘调整连续数值 |
| [Upload 上传](/components/upload) | 选择、拖拽与图片墙上传，格式 / 大小 / 数量校验、预览与重试 |
| [SignaturePad 签名板](/components/signature-pad) | Canvas 手写签名与清除 |
| [ColorPicker 颜色选择器](/components/color-picker) | 全量 / 限量色板、自定义色相与色值、取消颜色 |

## 数据显示

| 组件 | 说明 |
| --- | --- |
| [Avatar 头像](/components/avatar) | 圆形 / 矩形头像，图片、图标、字符与头像组 |
| [Timeline 时间轴](/components/timeline) | 按时间垂直展示事件，连续 / 断点、校验与折叠 |
| [Card 卡片](/components/card) | 容器、描边与投影、圆角、封面、操作区与拖拽态 |
| [Tabs 标签页](/components/tabs) | 线条式、胶囊式、卡片式，状态、徽标与溢出处理 |
| [Tag 标签](/components/tag) | 属性、选项、状态与身份标签 |
| [Badge 徽标](/components/badge) | 数字、圆点与角标 |
| [Tooltip 文字提示](/components/tooltip) | 悬停解释操作或补充信息 |
| [Popover 气泡卡片](/components/popover) | 悬停或点击浮出标题、操作与复杂内容 |
| [Collapse 折叠面板](/components/collapse) | 折叠或展开相关内容，含文本展开/收起 |
| [Empty 空状态](/components/empty) | 空数据、无结果与初始化引导，尺寸与操作按钮 |
| [Placeholder 占位符](/components/placeholder) | 默认图片与加载失败占位、尺寸与颜色 |
| [ImageViewer 图片预览](/components/image-viewer) | 浮层预览、翻页、缩放、旋转、下载与自定义操作 |
| [Listbox 列表选择](/components/listbox) | 单选 / 多选列表与键盘操作 |
| [Tree 树形控件](/components/tree) | 展开收起、多选与层级勾选 |
| [Carousel 走马灯](/components/carousel) | 箭头、指示器、键盘与自动播放 |
| [ChatBubble 聊天气泡](/components/chat-bubble) | 对话内容、头像与作者时间 |
| [OrderList 排序列表](/components/order-list) | 上下移动与拖拽排序 |
| [VirtualScroller 虚拟滚动](/components/virtual-scroller) | 固定行高长列表的高效渲染 |

## 导航

| 组件 | 说明 |
| --- | --- |
| [Anchor 锚点](/components/anchor) | 页内快速定位，标准 / 层级、定位线与加载状态 |
| [NavigationMenu 导航菜单](/components/navigation-menu) | 顶部 / 侧边导航，层级菜单、徽标、更多与收起 |
| [ScrollBar 滚动条](/components/scroll-bar) | 垂直 / 水平 / 双轴、常驻显示与描边型滚动条 |
| [Steps 步骤条](/components/steps) | 引导按步骤完成任务，基础 / 简单，横纵向 |
| [Pagination 分页](/components/pagination) | 普通 / 小型分页，总量、每页条数与跳转 |
| [Breadcrumb 面包屑](/components/breadcrumb) | 层级路径、超长折叠与单层级省略 |
| [Dropdown 下拉菜单](/components/dropdown) | 悬停 / 点击 / 右键，级联与分组操作列表 |
| [BottomTabs 底部导航](/components/bottom-tabs) | 底部主导航、图标与徽标 |
| [CommandPalette 命令面板](/components/command-palette) | 搜索并执行命令的模态面板 |
| [Dock 程序坞](/components/dock) | 图标导航栏，缩放、徽标与方向键 |
| [SpeedDial 悬浮快捷操作](/components/speed-dial) | 悬浮按钮展开多个快捷操作 |

## 反馈

| 组件 | 说明 |
| --- | --- |
| [Dialog 对话框](/components/dialog) | 模态确认、状态图标、自定义内容、尺寸、自适应与嵌套 |
| [Drawer 抽屉](/components/drawer) | 覆盖 / 挤压、模态、尺寸、标题操作、Tabs 与操作区对齐 |
| [Alert 警告提示](/components/alert) | 带标题、描述和操作的警告提示 |
| [Notice 常驻提示](/components/notice) | 四种类型、标题与操作、居中、通栏与文本截断 |
| [Notification 通知提醒框](/components/notification) | 命令式调用、自动关闭、操作按钮、色条与自定义布局 |
| [Progress 进度条](/components/progress) | 线性与圆形、成功 / 失败、不确定进度与自定义文案 |
| [Toast 全局提示](/components/toast) | 五种类型、显示时长、操作与关闭、多条合并 |
| [Spin 加载中](/components/spin) | 尺寸、描述、颜色、延迟显示与蒙层加载 |
| [Skeleton 骨架屏](/components/skeleton) | 文本与形状占位、卡片组合与渐进式加载 |
| [Tour 漫游式引导](/components/tour) | 聚光灯高亮目标并逐步展示说明 |

## 规划中

所有已实现组件均已有文档页。
