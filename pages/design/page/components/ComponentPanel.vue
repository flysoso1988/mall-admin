<template>
  <div class="component-panel">
    <div class="component-list">
      <el-input v-model="componentSearch" size="mini" placeholder="搜索组件" prefix-icon="el-icon-search" />
      <el-collapse v-model="activeCollapse" class="mt10">
        <el-collapse-item title="基础组件" name="basic">
          <div
            v-for="comp in filteredBasicComponents"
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
          <div
            v-for="comp in filteredProductComponents"
            :key="comp.type"
            class="component-item"
            draggable="true"
            @dragstart="onComponentDragStart($event, comp)"
            @click="onComponentClick(comp)"
          >
            <i :class="comp.icon"></i>
            <span>{{ comp.label }}</span>
            <span v-if="comp.isDynamic" class="dynamic-tag">动态</span>
          </div>
        </el-collapse-item>
        <el-collapse-item title="其他组件" name="other">
          <div class="empty-tip">暂无可用组件</div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script>
import { componentDefs } from './ComponentDefs.js';

export default {
  name: 'ComponentPanel',
  data() {
    return {
      componentSearch: '',
      activeCollapse: ['basic'],
    };
  },
  computed: {
    basicComponents() {
      return componentDefs.filter(c => c.category === 'basic');
    },
    productComponents() {
      return componentDefs.filter(c => c.category === 'product');
    },
    filteredBasicComponents() {
      if (!this.componentSearch) return this.basicComponents;
      const search = this.componentSearch.toLowerCase();
      return this.basicComponents.filter(c =>
        c.label.toLowerCase().includes(search) || c.type.toLowerCase().includes(search)
      );
    },
    filteredProductComponents() {
      if (!this.componentSearch) return this.productComponents;
      const search = this.componentSearch.toLowerCase();
      return this.productComponents.filter(c =>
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
    this.$emit('update:basicComponents', componentDefs);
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
.dynamic-tag {
  font-size: 10px;
  background: #409eff;
  color: #fff;
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: auto;
}
.component-list::-webkit-scrollbar {
  width: 6px;
}
.component-list::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}
</style>
