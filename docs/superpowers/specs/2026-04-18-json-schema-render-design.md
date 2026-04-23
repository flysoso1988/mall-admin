# JSON Schema 驱动组件渲染设计方案

## 背景

当前页面编辑器的组件渲染在代码中硬编码（v-if 方式），导致：
1. 后台和客户端（小程序/App）渲染逻辑不同步
2. 更新组件需要双方同时发版
3. 小程序/App 更新需要审核

## 目标

通过 JSON Schema 驱动渲染，实现：
1. 组件定义统一存储在数据库
2. 后台和客户端共用相同的渲染规则
3. 更新组件属性时双方同步生效，无需审核

## 数据库设计

### 表 1: 组件定义表 (vk-design-components) - 已有

存储所有组件的元数据和渲染 schema：

```json
{
  "_id": "text",
  "type": "text",
  "label": "文本",
  "icon": "el-icon-document",
  "category": "basic",
  "defaultProps": {
    "content": "请输入文本",
    "fontSize": 14,
    "color": "#333333",
    "textAlign": "left",
    "bold": false
  },
  "propsConfig": [
    { "key": "content", "label": "文本内容", "type": "textarea" },
    { "key": "fontSize", "label": "字体大小", "type": "number" },
    { "key": "color", "label": "文字颜色", "type": "color" },
    { "key": "textAlign", "label": "对齐方式", "type": "select", "options": [{ "label": "左对齐", "value": "left" }, { "label": "居中", "value": "center" }, { "label": "右对齐", "value": "right" }] },
    { "key": "bold", "label": "加粗", "type": "switch" }
  ],
  "schema": {
    "tag": "div",
    "class": ["canvas-render"],
    "style": {
      "fontSize": "${fontSize}px",
      "color": "${color}",
      "textAlign": "${textAlign}",
      "fontWeight": "${bold ? 'bold' : 'normal'}"
    },
    "children": [
      { "type": "text", "bind": "content" }
    ]
  },
  "isDynamic": false,
  "sort": 1,
  "status": 1,
  "_add_time": "2026-04-18"
}
```

**字段说明：**

| 字段 | 说明 |
|------|------|
| `type` | 组件唯一标识 |
| `label` | 显示名称 |
| `icon` | 图标 |
| `category` | 分类（basic/product/other） |
| `defaultProps` | 静态默认值（不含数据源） |
| `propsConfig` | 属性配置（用于 PropsPanel 渲染表单） |
| `schema` | 渲染规则（不含数据源配置） |
| `isDynamic` | 是否动态组件（需要数据源） |
| `sort` | 排序 |
| `status` | 状态 |

### 表 2: 页面表 (vk-design-page) - 已有

存储页面和页面上的组件实例：

```json
{
  "_id": "page_xxx",
  "title": "首页",
  "backgroundColor": "#ffffff",
  "backgroundImage": "",
  "components": [
    { "id": "comp_1", "type": "text", "props": { "content": "Hello", "fontSize": 16 } },
    { "id": "comp_2", "type": "image", "props": { "src": "xxx.jpg", "width": "100%" } },
    { "id": "comp_3", "type": "goodsList", "props": {
      "api": "admin/goods/getList",
      "params": { "pageSize": 10 },
      "listKey": "list",
      "itemStyle": { "width": "50%" }
    }}
  ]
}
```

**组件实例结构说明：**

| 字段 | 说明 |
|------|------|
| `id` | 实例唯一ID（自动生成） |
| `type` | 组件类型（关联组件定义） |
| `props` | 用户配置的所有属性（含数据源配置） |

**动态组件数据源配置（存于 props）：**

| 字段 | 说明 |
|------|------|
| `api` | 数据接口地址 |
| `params` | 请求参数 |
| `listKey` | 列表数据在响应中的字段名 |
| `itemStyle` | 列表项样式（用户自定义） |

## Schema 结构

### 基础字段

| 字段 | 类型 | 说明 |
|------|------|------|
| tag | string | HTML 标签或组件名 |
| class | array/object | class 绑定 |
| style | object | 内联样式 |
| attrs | object | HTML 属性 |
| if | string | 条件表达式 |
| children | array | 子节点 |

### 数据源字段（动态组件）

动态组件的 `dataSource` 配置存在组件实例的 `props` 中，schema 中只使用变量引用：

| 字段 | 类型 | 说明 |
|------|------|------|
| repeat | string | 循环表达式 `${list}` |
| itemKey | string | 循环项变量名，默认 `item` |

**注意：** dataSource 配置不在 schema 中定义，而是在 PropsPanel 中配置后存入组件实例的 props。

### 变量语法

| 语法 | 说明 | 示例 |
|------|------|------|
| `${key}` | 替换为 props 值 | `${fontSize}` → `14` |
| `${key ? 'a' : 'b'}` | 三元表达式 | `${bold ? 'bold' : 'normal'}` |
| `${item.xxx}` | 访问循环项 | `${item.image}` |
| `${arr[0].name}` | 访问数组项 | - |

## 组件类型

### 静态组件

纯 props 渲染，无需请求数据：

```json
{
  "type": "text",
  "schema": {
    "tag": "div",
    "class": ["canvas-render"],
    "children": [{ "type": "text", "bind": "content" }]
  }
}
```

### 动态组件

需要请求数据后渲染，数据源由用户在 PropsPanel 中配置：

**组件定义（schema）：**
```json
{
  "type": "goodsList",
  "isDynamic": true,
  "schema": {
    "tag": "div",
    "class": ["goods-list"],
    "children": [
      {
        "tag": "div",
        "class": ["goods-item"],
        "repeat": "${list}",
        "children": [
          { "tag": "img", "attrs": { "src": "${item.image}" } }
        ]
      }
    ]
  }
}
```

**组件实例（用户配置的数据源存于 props）：**
```json
{
  "id": "comp_xxx",
  "type": "goodsList",
  "props": {
    "api": "admin/goods/getList",
    "params": { "pageSize": 10 },
    "listKey": "list"
  }
}
```

## Schema 解析器

### 核心函数

```js
/**
 * 将 schema + props 转换为 VNode
 * @param {Object} schema - 渲染配置
 * @param {Object} props - 组件属性
 * @param {Function} h - createElement
 * @param {Object} context - 上下文 { fetch, onSelect, onDelete }
 * @returns {VNode|Array<VNode>}
 */
function parseSchema(schema, props, h, context)
```

### 解析流程

1. **条件处理** - 如果 `if` 表达式为 false，返回 null
2. **数据获取** - 如果有 `dataSource`，先请求数据
3. **属性解析** - 替换 `${}` 占位符
4. **循环处理** - 如果有 `repeat`，生成 VNode 数组
5. **子节点解析** - 递归处理 children
6. **返回 VNode** - 生成最终虚拟 DOM

### 辅助函数

```js
function resolveValue(str, props)    // 替换占位符
function evaluate(expr, props)       // 计算表达式
function parseClass(cls, props)      // 解析 class
function parseStyle(style, props)    // 解析 style
```

## 实施步骤

### 阶段 1: 数据库与基础组件

1. 创建 `sys_component_defs` 数据库集合
2. 初始化基础组件数据（text, image, button, swiper, goodsCard）
3. 将现有 basicComponents 转换为 schema 格式

### 阶段 2: Admin 端适配

1. 创建 SchemaRenderer 组件
2. 修改 ComponentPanel 从数据库读取组件定义
3. 修改 Canvas 使用 SchemaRenderer 渲染
4. 实现组件定义的后台管理页面（CRUD）

### 阶段 3: 动态组件支持

1. 扩展解析器支持 dataSource
2. 添加 fetch 方法封装
3. 实现 goodsList 等动态组件

### 阶段 4: 客户端适配

1. 小程序端实现相同的 Schema 解析器
2. App 端实现相同的 Schema 解析器
3. 统一接口规范

## 文件变更

- `pages/design/page/components/ComponentPanel.vue` - 从数据库读取组件定义
- `pages/design/page/components/Canvas.vue` - 使用 SchemaRenderer 替代 render 函数
- `components/SchemaRenderer.vue` - 新增 schema 解析器组件
- `admin/design/component/` - 新增组件定义管理页面

## 数据库变更

- 新增 `sys_component_defs` 集合
- 页面组件实例结构保持不变
