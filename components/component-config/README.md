# 组件配置优化方案使用说明

## 概述
本方案优化了组件配置的数据结构，支持显示配置名称和类型，提供类似万能表单的用户体验。

## 主要改进

### 1. 新的配置结构
```json
{
  "config": {
    "fields": [
      {
        "key": "text",
        "title": "文本内容",
        "type": "text",
        "default": "默认文本",
        "placeholder": "请输入文本内容",
        "tips": "这是文本字段的提示信息"
      }
    ]
  },
  "defaultProps": {
    "text": "默认文本"
  }
}
```

### 2. 支持的字段类型
- `text`: 单行文本输入
- `textarea`: 多行文本输入
- `number`: 数字输入
- `color`: 颜色选择器
- `radio`: 单选按钮
- `checkbox`: 多选按钮
- `select`: 下拉选择
- `switch`: 开关
- `slider`: 滑块
- `bar-title`: 分组标题

## 使用方法

### 1. 创建组件时使用新配置
在组件管理页面，使用新的配置字段：

- **组件配置定义 (config)**: 定义配置字段的结构
- **默认属性值 (defaultProps)**: 设置默认值

### 2. 在设计页面使用
在设计页面，组件配置将自动显示为友好的表单界面：

- 显示配置名称和类型
- 提供适当的输入控件
- 显示提示信息
- 实时预览效果

### 3. 向后兼容
系统保持对现有简单props格式的兼容：
- 如果组件有config字段，使用新的表单界面
- 如果只有props字段，使用原有的简单输入界面

## 示例配置

### 文本显示组件
```json
{
  "config": {
    "fields": [
      {
        "key": "text",
        "title": "显示文本",
        "type": "text",
        "default": "Hello World",
        "placeholder": "请输入要显示的文本"
      },
      {
        "key": "fontSize",
        "title": "字体大小",
        "type": "number",
        "default": 14,
        "min": 8,
        "max": 72
      }
    ]
  },
  "defaultProps": {
    "text": "Hello World",
    "fontSize": 14
  }
}
```

### 按钮组件
```json
{
  "config": {
    "fields": [
      {
        "key": "text",
        "title": "按钮文字",
        "type": "text",
        "default": "点击我"
      },
      {
        "key": "type",
        "title": "按钮类型",
        "type": "select",
        "default": "primary",
        "data": [
          { "value": "primary", "label": "主要" },
          { "value": "success", "label": "成功" },
          { "value": "warning", "label": "警告" }
        ]
      }
    ]
  },
  "defaultProps": {
    "text": "点击我",
    "type": "primary"
  }
}
```

## 技术实现

### 1. 配置表单组件
- 位置: `components/component-config/component-config-form.vue`
- 功能: 动态渲染配置表单
- 支持: 所有字段类型的渲染和交互

### 2. 数据结构
- 数据库schema已更新，支持config和defaultProps字段
- 云函数已更新，支持新字段的存储

### 3. 设计页面集成
- 自动检测配置类型
- 智能切换新旧配置界面
- 实时更新组件属性

## 迁移指南

### 现有组件迁移
1. 在组件管理页面编辑现有组件
2. 将原有的props配置转换为config格式
3. 设置defaultProps为默认值
4. 保存组件配置

### 新组件创建
1. 使用新的配置结构定义组件
2. 在设计页面享受更好的配置体验

## 注意事项

1. **模板变量**: 确保模板中的变量名与config字段的key一致
2. **样式变量**: 样式中的变量也需要与config字段对应
3. **默认值**: 始终设置合理的默认值
4. **验证**: 配置字段时考虑用户输入验证

## 优势

1. **用户体验**: 友好的配置界面，类似万能表单
2. **可维护性**: 结构化的配置定义，易于维护
3. **扩展性**: 支持多种字段类型，易于扩展
4. **一致性**: 与现有表单系统保持一致的设计