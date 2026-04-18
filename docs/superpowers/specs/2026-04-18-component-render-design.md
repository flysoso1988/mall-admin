# 页面编辑器组件渲染重构设计方案

## 背景

当前页面编辑器的组件渲染采用硬编码的 v-if 方式（Canvas.vue），每新增一种组件类型都需要修改 Canvas.vue 代码。这种方式不利于扩展和维护。

参考 PuckEditor 的设计理念，让每个组件自己定义渲染逻辑。

## 目标

将组件渲染逻辑从 Canvas.vue 移到 ComponentPanel.vue 的 basicComponents 数组中，实现组件定义的自我渲染。

## 设计

### render 函数签名

```js
render(h, props, context) {
  // h: createElement 函数 (Vue 2)
  // props: 组件属性对象 (comp.props)
  // context: {
  //   selected: Boolean,      // 是否被选中
  //   component: Object,       // 完整组件数据
  //   index: Number,           // 在数组中的索引
  //   onSelect: Function,      // 选中回调
  //   onDelete: Function      // 删除回调
  // }
  // 返回: VNode
}
```

### 组件数据结构

```js
{
  type: 'text',
  label: '文本',
  icon: 'el-icon-document',
  defaultProps: { content: '请输入文本', fontSize: 14, color: '#333333', textAlign: 'left', bold: false },
  propsConfig: [
    { key: 'content', label: '文本内容', type: 'textarea' },
    // ...
  ],
  render(h, props, context) {
    return h('div', {
      class: ['canvas-render', { selected: context.selected }],
      style: { ... },
      on: { click: context.onSelect }
    }, props.content);
  }
}
```

### 数据流

1. `ComponentPanel.vue` - 定义 basicComponents 数组（包含 render 函数）
2. 通过 `emit('update:basicComponents', basicComponents)` 或直接共享给父组件
3. `update.vue` - 持有组件定义，通过 props 传递给 Canvas
4. `Canvas.vue` - 遍历 pageData.components，调用对应组件的 render 函数

### Canvas.vue 渲染逻辑

```vue
<div
  v-for="(comp, index) in pageData.components"
  :key="comp.id"
  class="canvas-component"
>
  <component
    :is="getComponentRender(comp.type)"
    :props="comp.props"
    :selected="selectedId === comp.id"
    :component="comp"
    :index="index"
    @select="$emit('select', comp)"
    @delete="$emit('delete', comp.id)"
  />
</div>
```

或者直接调用 render 函数：

```js
renderComponent(h, comp, index) {
  const componentDef = this.componentsMap[comp.type];
  if (!componentDef || !componentDef.render) return null;
  return componentDef.render(h, comp.props, {
    selected: this.selectedId === comp.id,
    component: comp,
    index,
    onSelect: () => this.$emit('select', comp),
    onDelete: () => this.$emit('delete', comp.id)
  });
}
```

### 优势

1. 新增组件只需在 basicComponents 数组中添加一项
2. Canvas.vue 无需修改，不包含任何组件类型判断
3. 组件的渲染逻辑和组件定义放在一起，维护方便
4. 组件定义文件保持不变，满足用户要求

## 实施步骤

1. 在 ComponentPanel.vue 的每个组件定义中添加 render 函数
2. 修改 update.vue，将 basicComponents 传递给 Canvas.vue
3. 修改 Canvas.vue，使用动态 render 方式替代 v-if 硬编码
4. 测试各组件的渲染和交互

## 文件变更

- `pages/design/page/components/ComponentPanel.vue` - 添加 render 函数
- `pages/design/page/components/Canvas.vue` - 改为动态渲染
- `pages/design/page/update.vue` - 传递组件定义
