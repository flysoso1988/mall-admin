<template>
  <div class="canvas-area" @dragover.prevent="$emit('drag-over')" @drop="$emit('drop')">
    <div
      class="canvas-inner"
      :style="{
        backgroundColor: pageData ? pageData.backgroundColor : '#ffffff',
        backgroundImage: pageData && pageData.backgroundImage ? `url(${pageData.backgroundImage})` : 'none',
      }"
    >
      <div class="canvas-header" @click="$emit('canvas-click')">
        <div class="page-status">
          <div>12:00</div>
          <div>100%</div>
        </div>
        <span class="page-title">{{ pageData.title }}</span>
      </div>
      <scroll-view scroll-y style="width: 375px; height: calc(812px - 78px)">
        <div
          v-for="(comp, index) in pageData.components"
          :key="comp.id"
          class="canvas-component"
          :class="{
            selected: selectedId === comp.id,
            dragging: draggingIndex === index,
            'drag-over-top': dropTargetIndex === index && draggingIndex > index,
            'drag-over-bottom': dropTargetIndex === index && draggingIndex < index,
          }"
          draggable="true"
          @dragstart="$emit('component-drag-start', $event, index)"
          @dragover.prevent="$emit('component-drag-over', $event, index)"
          @drop.prevent="$emit('component-drop', $event, index)"
          @dragend="$emit('component-drag-end')"
          @click.stop="$emit('select', comp)"
        >
          <component :is="getComponentRender(comp, index)" />
          <div v-if="selectedId === comp.id" class="component-actions">
            <i class="el-icon-delete" @click.stop="$emit('delete', comp.id)"></i>
          </div>
        </div>
      </scroll-view>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'PageCanvas',
    props: {
      pageData: {
        type: Object,
        default: null,
      },
      componentDefs: {
        type: Array,
        default: () => [],
      },
      selectedId: {
        type: String,
        default: null,
      },
      draggingIndex: {
        type: Number,
        default: -1,
      },
      dropTargetIndex: {
        type: Number,
        default: -1,
      },
    },
    computed: {
      componentDefMap() {
        const map = {};
        (this.componentDefs || []).forEach((def) => {
          map[def.type] = def;
        });
        return map;
      },
    },
    methods: {
      getComponentDef(type) {
        return this.componentDefMap[type] || {};
      },
      getComponentRender(comp, index) {
        const def = this.getComponentDef(comp.type);
        if (!def || !def.render) return 'div';
        const self = this;
        return {
          render(h) {
            return def.render(h, comp.props, {
              selected: self.selectedId === comp.id,
              component: comp,
              index,
              onSelect: () => self.$emit('select', comp),
              onDelete: () => self.$emit('delete', comp.id),
            });
          },
        };
      },
      onImageError(event) {
        event.target.style.display = 'none';
        const placeholder = event.target.parentElement.querySelector('.image-placeholder, .goods-image-placeholder');
        if (placeholder) placeholder.style.display = 'flex';
      },
    },
  };
</script>

<style lang="scss" scoped>
  .canvas-area {
    flex: 1;
    background: #f8f8f8;
    overflow-y: auto;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .canvas-header {
    text-align: center;
    cursor: pointer;
    background-color: #3772e8;
    color: #fff;
    .page-status {
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 30px;
      font-size: 14px;
      box-sizing: border-box;
    }
    .page-title {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 44px;
      font-size: 16px;
    }
  }
  .canvas-inner {
    width: 375px;
    height: 812px;
  }
  .canvas-component {
    position: relative;
    cursor: move;
    border: 1px solid transparent;
  }
  .canvas-component:hover,
  .canvas-component.selected {
    border: 1px dashed #409eff;
    box-shadow: 0 0 8px rgba(64, 158, 255, 0.3);
  }
  .canvas-component.drag-over-top::before {
    content: '';
    position: absolute;
    top: -2px;
    left: 0;
    right: 0;
    height: 4px;
    background: #409eff;
    border-radius: 2px;
    z-index: 10;
  }
  .canvas-component.drag-over-bottom::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    right: 0;
    height: 4px;
    background: #409eff;
    border-radius: 2px;
    z-index: 10;
  }
  .component-actions {
    position: absolute;
    top: 0;
    right: 0;
    width: 24px;
    height: 24px;
    background: #f56c6c;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    cursor: pointer;
    i {
      font-size: 14px;
    }
  }
  .canvas-render {
    width: 100%;
    min-height: 40px;
  }
  // .canvas-render.selected {
  //   outline: 2px solid #409eff;
  //   outline-offset: 2px;
  // }
  .image-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 120px;
    background: #f5f5f5;
    color: #999;
    i {
      font-size: 32px;
      margin-bottom: 8px;
    }
  }
  .swiper-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 150px;
    background: #f5f5f5;
    color: #999;
    i {
      font-size: 32px;
      margin-bottom: 8px;
    }
  }
  .goods-card {
    display: flex;
    background: #fff;
    padding: 10px;
    .goods-image {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 4px;
    }
    .goods-image-placeholder {
      width: 80px;
      height: 80px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f5f5;
      border-radius: 4px;
      i {
        font-size: 24px;
        color: #999;
      }
    }
    .goods-info {
      flex: 1;
      margin-left: 10px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .goods-title {
        font-size: 14px;
        color: #333;
      }
      .goods-price {
        .price {
          color: #f56c6c;
          font-size: 16px;
          font-weight: bold;
        }
        .original-price {
          color: #999;
          font-size: 12px;
          text-decoration: line-through;
          margin-left: 4px;
        }
      }
    }
  }
</style>
