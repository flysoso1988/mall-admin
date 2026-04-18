<template>
  <div class="component-panel">
    <div class="component-list">
      <el-input v-model="componentSearch" size="mini" placeholder="搜索组件" prefix-icon="el-icon-search" />
      <el-collapse v-model="activeCollapse" class="mt10">
        <el-collapse-item title="基础组件" name="basic">
          <div
            v-for="comp in filteredComponents"
            :key="comp.type"
            class="component-item"
            draggable="true"
            @dragstart="onComponentDragStart($event, comp)"
            @click="onComponentClick(comp)"
          >
            <i :class="comp.icon"></i>
            <span>{{ comp.label }}</span>
          </div>
        </el-collapse-item>
        <el-collapse-item title="商品组件" name="product">
          <div class="empty-tip">暂无可用组件</div>
        </el-collapse-item>
        <el-collapse-item title="其他组件" name="other">
          <div class="empty-tip">暂无可用组件</div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ComponentPanel',
  data() {
    return {
      componentSearch: '',
      activeCollapse: ['basic'],
      basicComponents: [
        {
          type: 'text',
          label: '文本',
          icon: 'el-icon-document',
          defaultProps: { content: '请输入文本', fontSize: 14, color: '#333333', textAlign: 'left', bold: false },
          propsConfig: [
            { key: 'content', label: '文本内容', type: 'textarea' },
            { key: 'fontSize', label: '字体大小', type: 'number' },
            { key: 'color', label: '文字颜色', type: 'color' },
            { key: 'textAlign', label: '对齐方式', type: 'select', options: [{ label: '左对齐', value: 'left' }, { label: '居中', value: 'center' }, { label: '右对齐', value: 'right' }] },
            { key: 'bold', label: '加粗', type: 'switch' },
          ],
          render(h, props, { selected, onSelect }) {
            return h('div', {
              class: ['canvas-render', { selected }],
              style: {
                fontSize: props.fontSize + 'px',
                color: props.color,
                textAlign: props.textAlign,
                fontWeight: props.bold ? 'bold' : 'normal',
              },
              on: { click: onSelect },
            }, props.content);
          },
        },
        {
          type: 'image',
          label: '图片',
          icon: 'el-icon-picture',
          defaultProps: { src: '', width: '100%', height: '200px', borderRadius: '0' },
          propsConfig: [
            { key: 'src', label: '图片地址', type: 'text' },
            { key: 'width', label: '宽度', type: 'text' },
            { key: 'height', label: '高度', type: 'text' },
            { key: 'borderRadius', label: '圆角', type: 'text' },
          ],
          render(h, props, { selected, onSelect }) {
            if (props.src) {
              return h('div', {
                class: ['canvas-render', { selected }],
                style: { width: props.width, height: props.height, borderRadius: props.borderRadius, overflow: 'hidden' },
                on: { click: onSelect },
              }, [h('img', { attrs: { src: props.src }, style: { width: '100%', height: '100%', display: 'block' } })]);
            }
            return h('div', {
              class: ['canvas-render', 'image-placeholder', { selected }],
              on: { click: onSelect },
            }, [h('i', { class: 'el-icon-picture' }), h('span', '暂无图片')]);
          },
        },
        {
          type: 'button',
          label: '按钮',
          icon: 'el-icon-circle-plus',
          defaultProps: { text: '按钮', bgColor: '#409EFF', textColor: '#ffffff', width: '120px', height: '40px', borderRadius: '4px' },
          propsConfig: [
            { key: 'text', label: '按钮文字', type: 'text' },
            { key: 'bgColor', label: '背景颜色', type: 'color' },
            { key: 'textColor', label: '文字颜色', type: 'color' },
            { key: 'width', label: '宽度', type: 'text' },
            { key: 'height', label: '高度', type: 'text' },
            { key: 'borderRadius', label: '圆角', type: 'text' },
          ],
          render(h, props, { selected, onSelect }) {
            return h('div', {
              class: ['canvas-render', { selected }],
              on: { click: onSelect },
            }, [h('button', {
              style: {
                width: props.width,
                height: props.height,
                backgroundColor: props.bgColor,
                color: props.textColor,
                borderRadius: props.borderRadius,
                border: 'none',
                cursor: 'pointer',
              },
            }, props.text)]);
          },
        },
        {
          type: 'swiper',
          label: '轮播',
          icon: 'el-icon-picture-outline',
          defaultProps: { images: [], autoplay: true, interval: 3000, indicatorDots: true },
          propsConfig: [
            { key: 'images', label: '图片列表(JSON)', type: 'array' },
            { key: 'autoplay', label: '自动播放', type: 'switch' },
            { key: 'interval', label: '间隔时间(ms)', type: 'number' },
            { key: 'indicatorDots', label: '显示指示器', type: 'switch' },
          ],
          render(h, props, { selected, onSelect }) {
            if (props.images && props.images.length > 0) {
              return h('div', {
                class: ['canvas-render', 'swiper-box', { selected }],
                on: { click: onSelect },
              }, props.images.map(img => h('div', { class: 'swiper-item' }, [h('img', { attrs: { src: img.src } })])));
            }
            return h('div', {
              class: ['canvas-render', 'swiper-placeholder', { selected }],
              on: { click: onSelect },
            }, [h('i', { class: 'el-icon-picture-outline' }), h('span', '请添加轮播图片')]);
          },
        },
        {
          type: 'goodsCard',
          label: '商品卡片',
          icon: 'el-icon-goods',
          defaultProps: { image: '', title: '商品标题', price: 0, originalPrice: 0 },
          propsConfig: [
            { key: 'image', label: '商品图片', type: 'text' },
            { key: 'title', label: '商品标题', type: 'text' },
            { key: 'price', label: '现价', type: 'number' },
            { key: 'originalPrice', label: '原价', type: 'number' },
          ],
          render(h, props, { selected, onSelect }) {
            return h('div', {
              class: ['canvas-render', 'goods-card', { selected }],
              on: { click: onSelect },
            }, [
              props.image ? h('img', { class: 'goods-image', attrs: { src: props.image } }) : h('div', { class: 'goods-image-placeholder' }, [h('i', { class: 'el-icon-goods' })]),
              h('div', { class: 'goods-info' }, [
                h('div', { class: 'goods-title' }, props.title),
                h('div', { class: 'goods-price' }, [
                  h('span', { class: 'price' }, '￥' + props.price),
                  props.originalPrice > 0 ? h('span', { class: 'original-price' }, '￥' + props.originalPrice) : null,
                ]),
              ]),
            ]);
          },
        },
      ],
    };
  },
  computed: {
    filteredComponents() {
      if (!this.componentSearch) return this.basicComponents;
      const search = this.componentSearch.toLowerCase();
      return this.basicComponents.filter(c =>
        c.label.toLowerCase().includes(search) || c.type.toLowerCase().includes(search)
      );
    },
  },
  methods: {
    onComponentDragStart(event, comp) {
      this.$emit('drag-start', comp);
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'copy';
      }
    },
    onComponentClick(comp) {
      this.$emit('component-click', comp);
    },
  },
  mounted() {
    this.$emit('update:basicComponents', this.basicComponents);
  },
};
</script>

<style lang="scss" scoped>
.component-panel {
  width: 280px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  padding: 10px;
  box-sizing: border-box;
}
.component-list {
  flex: 1;
  overflow-y: auto;
}
.mt10 {
  margin-top: 10px;
}
.component-list .el-collapse {
  border: none;
}
.component-list .el-collapse-item__header {
  padding: 0 12px;
  font-size: 13px;
}
.component-list .el-collapse-item__content {
  padding: 8px 12px;
}
.component-list .el-collapse-item__wrap {
  border: none;
}
.empty-tip {
  color: #999;
  font-size: 12px;
  text-align: center;
  padding: 10px 0;
}
.component-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
  &:hover {
    background: #e8e8e8;
  }
}
.component-list::-webkit-scrollbar {
  width: 6px;
}
.component-list::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}
</style>
