# 组件配置数据结构优化方案

## 当前问题
当前组件配置使用简单的JSON对象，无法显示配置名称和类型，用户体验较差。

## 优化方案
采用类似万能表单的配置结构，支持配置名称、类型、默认值等元数据。

## 新的配置结构

### 1. 组件配置定义 (config字段)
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
      },
      {
        "key": "color",
        "title": "文字颜色",
        "type": "color",
        "default": "#333333"
      },
      {
        "key": "fontSize",
        "title": "字体大小",
        "type": "number",
        "default": 14,
        "min": 8,
        "max": 72
      },
      {
        "key": "align",
        "title": "对齐方式",
        "type": "radio",
        "default": "left",
        "data": [
          { "value": "left", "label": "左对齐" },
          { "value": "center", "label": "居中对齐" },
          { "value": "right", "label": "右对齐" }
        ]
      }
    ]
  },
  "defaultProps": {
    "text": "默认文本",
    "color": "#333333",
    "fontSize": 14,
    "align": "left"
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
- `date`: 日期选择
- `time`: 时间选择
- `file`: 文件上传
- `image`: 图片上传

### 3. 完整的组件数据结构示例
```json
{
  "_id": "组件ID",
  "key": "ceshi",
  "name": "测试组件",
  "type": "基础组件",
  "icon": "vk-icon-batch-apply",
  "description": "这是一个测试组件",
  "template": "<div class=\"component-preview\">\n  hello {{ text }}\n</div>",
  "style": ".component-preview {\n  padding: 10px;\n  margin: 0;\n  background-color: {{ backgroundColor || '#ff9900' }};\n}",
  "config": {
    "fields": [
      {
        "key": "text",
        "title": "显示文本",
        "type": "text",
        "default": "wode",
        "placeholder": "请输入要显示的文本"
      },
      {
        "key": "backgroundColor",
        "title": "背景颜色",
        "type": "color",
        "default": "#ff9900"
      },
      {
        "key": "padding",
        "title": "内边距",
        "type": "number",
        "default": 10,
        "min": 0,
        "max": 50
      }
    ]
  },
  "defaultProps": {
    "text": "wode",
    "backgroundColor": "#ff9900",
    "padding": 10
  },
  "sort": 100,
  "status": 1,
  "_add_time": 1758824383300
}
```

### 4. 配置表单渲染规则
在组件编辑页面，根据config.fields动态生成表单：
- 显示友好的标题和提示信息
- 根据类型显示对应的表单控件
- 支持验证规则
- 实时预览效果

### 5. 向后兼容性
保持对现有简单props格式的兼容，如果config字段不存在，则使用原有的props配置方式。