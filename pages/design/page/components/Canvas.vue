<template>
  <div class="canvas-area" @dragover.prevent="$emit('drag-over')" @drop="$emit('drop')">
    <scroll-view
      scroll-y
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
        <div
          v-if="comp.type === 'text'"
          class="render-text"
          :style="{ fontSize: comp.props.fontSize + 'px', color: comp.props.color, textAlign: comp.props.textAlign, fontWeight: comp.props.bold ? 'bold' : 'normal' }"
        >
          {{ comp.props.content }}
        </div>
        <div v-else-if="comp.type === 'image'" class="render-image">
          <img
            v-if="comp.props.src"
            :src="comp.props.src"
            :style="{ width: comp.props.width, height: comp.props.height, borderRadius: comp.props.borderRadius }"
            @error="onImageError($event)"
          />
          <div v-if="!comp.props.src" class="image-placeholder"><i class="el-icon-picture"></i><span>暂无图片</span></div>
        </div>
        <div v-else-if="comp.type === 'button'" class="render-button">
          <button
            :style="{
              width: comp.props.width,
              height: comp.props.height,
              backgroundColor: comp.props.bgColor,
              color: comp.props.textColor,
              borderRadius: comp.props.borderRadius,
              border: 'none',
            }"
          >
            {{ comp.props.text }}
          </button>
        </div>
        <div v-else-if="comp.type === 'swiper'" class="render-swiper">
          <div v-if="comp.props.images && comp.props.images.length > 0" class="swiper-box">
            <div v-for="(img, idx) in comp.props.images" :key="idx" class="swiper-item">
              <img :src="img.src" />
            </div>
          </div>
          <div v-else class="swiper-placeholder"><i class="el-icon-picture-outline"></i><span>请添加轮播图片</span></div>
        </div>
        <div v-else-if="comp.type === 'goodsCard'" class="render-goods-card">
          <div class="goods-card">
            <img v-if="comp.props.image" :src="comp.props.image" class="goods-image" @error="onImageError($event)" />
            <div v-if="!comp.props.image" class="goods-image-placeholder"><i class="el-icon-goods"></i></div>
            <div class="goods-info">
              <div class="goods-title">{{ comp.props.title }}</div>
              <div class="goods-price">
                <span class="price">￥{{ comp.props.price }}</span>
                <span v-if="comp.props.originalPrice > 0" class="original-price">￥{{ comp.props.originalPrice }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="selectedId === comp.id" class="component-actions">
          <i class="el-icon-delete" @click.stop="$emit('delete', comp.id)"></i>
        </div>
      </div>
    </scroll-view>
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
    methods: {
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
    padding: 10px 0;
    text-align: center;
    cursor: pointer;
    background-color: #3772E8;
    color: #fff;
    height: 68px;
    .page-status {
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 30px;
      font-size: 14px;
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
  // .canvas-component.dragging {
  //   opacity: 0.5;
  //   transform: scale(0.98);
  // }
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
  .render-text {
    word-break: break-all;
  }
  .render-image {
    img {
      display: block;
      max-width: 100%;
    }
  }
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
  .render-button {
    button {
      cursor: pointer;
    }
  }
  .render-swiper {
    .swiper-box {
      display: flex;
      overflow-x: auto;
      gap: 8px;
    }
    .swiper-item {
      flex-shrink: 0;
      img {
        height: 150px;
        display: block;
      }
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
  .render-goods-card {
    .goods-card {
      display: flex;
      gap: 12px;
      padding: 12px;
      background: #f5f5f5;
      border-radius: 8px;
    }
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
      background: #e8e8e8;
      border-radius: 4px;
      color: #999;
      font-size: 24px;
    }
    .goods-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 8px;
    }
    .goods-title {
      font-size: 14px;
      color: #333;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .goods-price {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .price {
      color: #f00;
      font-size: 16px;
      font-weight: bold;
    }
    .original-price {
      color: #999;
      font-size: 12px;
      text-decoration: line-through;
    }
  }
</style>
