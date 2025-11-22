<template>
  <view class="page-body">
    <!-- 页面内容开始 -->
    <view class="header">
      <view class="header-left" @click="goback">
        <i class="el-icon-back"></i>
        <text>返回</text>
      </view>
      <view class="header-right">
        <view>{{ title }}</view>
        <view>
          <el-button size="mini" @click="preview">预览</el-button>
          <el-button size="mini" @click="save">保存</el-button>
        </view>
      </view>
    </view>
    <el-row>
      <el-col :span="5" style="padding: 15px 15px">
        <scroll-view scroll-y style="height: calc(100vh - 160px)">
          <el-input
            v-model="keywords"
            placeholder="搜索功能/组件"
            prefix-icon="el-icon-search"
            size="small"
            style="margin-bottom: 15px"
          ></el-input>
          <el-collapse v-model="activeNames" @change="handleChange">
            <el-collapse-item
              v-for="(category, key) in components"
              :key="key"
              :title="category.name"
              :name="category.name"
            >
              <div class="component-list">
                <draggable
                  class="component-drag-area"
                  :list="category.children || []"
                  :group="{ name: 'components', pull: 'clone', put: false }"
                  :sort="false"
                  :clone="cloneComponent"
                  ghost-class="sortable-ghost"
                  chosen-class="sortable-chosen"
                >
                  <div
                    class="component-item"
                    v-for="(element, index) in category.children || []"
                    :key="index"
                    @click="addToRight(element)"
                    :class="{ 'selected': selectedComponent && selectedComponent.key === element.key }"
                  >
                    <div class="component-icon">
                      <i :class="element.icon"></i>
                    </div>
                    <div class="component-name">
                      {{ element.name }}
                    </div>
                  </div>
                </draggable>
              </div>
            </el-collapse-item>
          </el-collapse>
        </scroll-view>
      </el-col>
      <el-col :span="13" style="background-color: #f8f8f8">
        <view style="width: 375px; height: 812px; background-color: #f5f5f5; margin: 0 auto">
          <view
            style="
              height: 47px;
              background-color: #3772e8;
              color: #fff;
              display: flex;
              justify-content: center;
              align-items: center;
            "
          >
            {{ form.title }}
          </view>
          <scroll-view scroll-y style="height: 100%">
            <draggable class="list-group" :list="form.component" group="components" @change="onListChange" ghost-class="sortable-ghost" chosen-class="sortable-chosen">
              <div
                class="list-group-item"
                v-for="(element, key) in form.component"
                :key="key"
                @click="selectComponent(key)"
                :class="{ 'selected': selectedComponent && selectedComponent.id === element.id }"
              >
                <dynamic-component :componentData="element" class="component-preview" />
                <div class="component-actions" @click.stop="removeComponent(key)">
                  删除
                </div>
              </div>
            </draggable>
          </scroll-view>
        </view>
      </el-col>
      <el-col :span="6">
        <div class="component-config-panel">
          <h3>组件配置</h3>
          <div v-if="selectedComponent" class="selected-component-config">
            <h4>{{ selectedComponent.name }}</h4>
            <div class="config-item">
              <label>ID:</label>
              <span>{{ selectedComponent.id }}</span>
            </div>
            <div class="config-item">
              <label>组件标识:</label>
              <span>{{ selectedComponent.key }}</span>
            </div>
            <div class="config-item">
              <label>组件类型:</label>
              <span>{{ selectedComponent.type || selectedComponent.component }}</span>
            </div>
            <div class="config-item">
              <label>属性配置:</label>
              <div class="props-config">
                <!-- 使用新的配置表单组件 -->
                <component-config-form
                  v-if="selectedComponent.config && selectedComponent.config.fields"
                  :component-data="selectedComponent"
                  :config-fields="selectedComponent.config.fields"
                  @update:props="handlePropsUpdate"
                />
                <!-- 兼容旧的简单配置方式 -->
                <div v-else-if="selectedComponent.props && Object.keys(selectedComponent.props).length > 0">
                  <div v-for="(value, key) in selectedComponent.props" :key="key" class="prop-item">
                    <label>{{ key }}:</label>
                    <el-input
                      :value="value"
                      @input="updatePropValue(key, $event)"
                      size="small"
                      style="margin-bottom: 10px;"
                    />
                  </div>
                </div>
                <div v-else class="no-config">
                  暂无属性配置
                </div>
              </div>
            </div>
            <div class="config-item">
              <label>样式配置:</label>
              <div class="style-config">
                <div v-if="selectedComponent.style && Object.keys(selectedComponent.style).length > 0">
                  <div v-for="(value, key) in selectedComponent.style" :key="key" class="style-item">
                    <label>{{ key }}:</label>
                    <el-input
                      :value="value"
                      @input="updateStyleValue(key, $event)"
                      size="small"
                      style="margin-bottom: 10px;"
                    />
                  </div>
                </div>
                <div v-else class="no-config">
                  暂无样式配置
                </div>
              </div>
            </div>
          </div>
          <div v-else class="no-component-selected">
            请选择一个组件
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- 页面内容结束 -->
  </view>
</template>

<script>
let that; // 当前页面对象
let vk = uni.vk; // vk实例
import draggable from "vuedraggable";
import DynamicComponent from '@/components/dynamic-component/dynamic-component.vue';
import ComponentConfigForm from '@/components/component-config/component-config-form.vue';
export default {
  components: {
    draggable,
    DynamicComponent,
  },
  data() {
    // 页面数据变量
    return {
      title: "",
      keywords: "",
      components: [],
      form: {
        title: "默认标题",
        component: [],
      },
      activeNames: [],
      selectedComponent: null,
    };
  },
  // 监听 - 页面每次【加载时】执行(如：前进)
  onLoad(options = {}) {
    that = this;
    vk = that.vk;
    that.options = options;
    that.init(options);
  },
  // 监听 - 页面【首次渲染完成时】执行。注意如果渲染速度快，会在页面进入动画完成前触发
  onReady() {},
  // 监听 - 页面每次【显示时】执行(如：前进和返回) (页面每次出现在屏幕上都触发，包括从下级页面点返回露出当前页面)
  onShow() {},
  // 监听 - 页面每次【隐藏时】执行(如：返回)
  onHide() {},
  // 函数
  methods: {
    // 处理配置表单更新
    handlePropsUpdate(newProps) {
      if (this.selectedComponent) {
        this.selectedComponent.props = { ...newProps };
      }
    },
    
    // 页面数据初始化函数
    init(options) {
      console.log(getCurrentPages());
      const { id } = options;
      that.title = id ? "编辑页面" : "添加页面";
      if (id) {
        that.getPage(id);
      }
      that.getComponents();
    },
    getPage(id) {
      vk.callFunction({
        url: "admin/design/page/sys/getInfo",
        data: { id },
      }).then((res) => {
        vk.pubfn.objectAssign(that.form, res.data);
      });
    },
    getComponents() {
      vk.callFunction({
        url: "admin/design/page/sys/getComponents",
        data: {},
        success: (res) => {
          console.log(res);
          // 根据type分组
          const groupMap = new Map();

          res.rows.forEach((item) => {
            const key = item.type;

            // 检查 Map 中是否已经有这个分组
            if (!groupMap.has(key)) {
              // 如果没有，就创建一个新的分组对象并放入 Map
              groupMap.set(key, {
                name: key,
                children: [],
              });
            }

            // 获取对应的分组对象，并将当前项添加到 children 数组中
            groupMap.get(key).children.push(item);
          });

          // Map 的 values() 返回一个迭代器，用 Array.from() 将其转换为数组
          const finalResult = Array.from(groupMap.values());
          console.log(finalResult);
          that.components = finalResult;
          that.activeNames = vk.pubfn.arrayObjectGetArray(finalResult, "name");
        },
      });
    },
    // 点击左侧项目添加到右侧
    addToRight(original) {
      console.log("添加到右侧", original, this.form);
      const { key, name, icon, props, component, style, defaultProps, template } = original;
      
      // 解析默认配置
      let parsedDefaultProps = {};
      try {
        if (defaultProps && typeof defaultProps === 'string') {
          parsedDefaultProps = JSON.parse(defaultProps);
        } else if (defaultProps && typeof defaultProps === 'object') {
          parsedDefaultProps = defaultProps;
        }
      } catch (e) {
        console.error('解析默认配置失败:', e);
      }
      
      // 合并默认配置和组件配置
      const componentData = {
        id: vk.pubfn.createOrderNo("M", 10),
        key,
        name,
        icon,
        component,
        template: template || '',
        props: { ...parsedDefaultProps, ...(props || {}) },
        style: style || {},
      };
      
      this.form.component.push(componentData);
      
      // 自动选中新添加的组件
      this.$nextTick(() => {
        this.selectComponent(this.form.component.length - 1);
      });
    },
    // 手风琴变化处理
    handleChange(val) {
      console.log("手风琴展开面板：", val);
    },
    // 克隆组件方法
    cloneComponent(original) {
      console.log("克隆组件:", original);
      const { key, name, icon, props, component, style, template } = original;
      return {
        id: vk.pubfn.createOrderNo("M", 10),
        key,
        name,
        icon,
        component,
        template: template || '',
        props,
        style,
      };
    },
    // 列表变化事件
    onListChange(evt) {
      console.log("列表变化:", evt);
    },
    // 移除组件
    removeComponent(index) {
      this.form.component.splice(index, 1);
      console.log("移除组件，剩余:", this.form.component);
    },
    // 选择组件
    selectComponent(index) {
      if (this.form.component[index]) {
        // 确保组件有必要的属性
        const component = this.form.component[index];
        if (!component.props) component.props = {};
        if (!component.style) component.style = {};
        this.selectedComponent = component;
      }
    },
    // 更新属性值
    updatePropValue(key, value) {
      if (this.selectedComponent) {
        this.$set(this.selectedComponent.props, key, value);
      }
    },
    // 更新样式值
    updateStyleValue(key, value) {
      if (this.selectedComponent) {
        this.$set(this.selectedComponent.style, key, value);
      }
    },
    preview() {},
    save() {
      console.log("保存", that.form);
      const url = that.form._id ? "admin/design/page/sys/update" : "admin/design/page/sys/add";

      vk.callFunction({
        url,
        title: "请求中...",
        data: that.form,
        success: (res) => {
          this.$notify({
            title: "成功",
            message: "这是一条成功的提示消息",
            type: "success",
            duration: 2000,
            onClose: () => {
              const pages = getCurrentPages();
              const page = pages[pages.length - 2];
              page.refresh();
              vk.navigateBack();
            },
          });
        },
      });
    },
    goback() {
      vk.navigateBack();
    },
    // 页面跳转
    pageTo(path) {
      vk.navigateTo(path);
    },
  },
  // 计算属性
  computed: {},
};
</script>
<style lang="scss" scoped>
.page-body {
  padding: 0;
  height: calc(100vh - 110px);
  overflow: hidden;
}
.header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 10px 15px;
  border-bottom: 1px solid #ebebeb;
  &-left {
    cursor: pointer;
    display: flex;
    align-items: center;
    border-right: 1px solid #ebebeb;
    padding-right: 24px;
  }
  &-right {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex: 1;
  }
}
.list-group-item {
  cursor: move;
  transition: all 0.3s;
  position: relative;
  // background-color: #fff;
  // border: 1px solid #e4e7ed;
  // display: flex;
  // justify-content: space-between;
  // align-items: center;

  &:hover {
    background-color: #ecf5ff;
    border-color: #b3d8ff;
    color: #409eff;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(64, 158, 255, 0.2);
    .component-actions {
      display: block;
    }
  }

  &:active {
    background-color: #3a8ee6;
    border-color: #3a8ee6;
    color: #fff;
    transform: translateY(0);
  }

  // 拖拽时的样式
  &.sortable-ghost {
    opacity: 0.5;
    background-color: #f0f9ff;
  }

  // 拖拽选中时的样式
  &.sortable-chosen {
    background-color: #e6f7ff;
    border-color: #91d5ff;
  }

  .component-content {
    flex: 1;
    font-weight: 500;
  }

  .component-actions {
    display: none;
    position: absolute;
    bottom: 0;
    right: 0;
    font-size: 12px;
    color: #fff;
    background-color: rgba(0, 0, 0, 0.4);
    padding: 0 10px;
    // margin-left: 10px;
  }
}

// 手风琴组件样式
.component-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 0;
  transition: all 0.3s;
  &:empty::before {
    content: "拖拽组件到这里或点击组件添加";
    display: block;
    text-align: center;
    color: #999;
    font-size: 14px;
    line-height: 168px;
  }

  // 拖拽悬停时的样式
  &.drag-over {
    border-color: #409eff;
    background-color: #ecf5ff;
  }
  .component-drag-area {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    width: 100%;
    min-height: 20px;
  }

  .component-item {
    width: calc(33.333% - 6px);
    min-height: 80px;
    padding: 12px 8px;
    background-color: #f5f7fa;
    border: 1px solid #e4e7ed;
    border-radius: 6px;
    cursor: move; // 修改为移动光标，表示可拖拽
    transition: all 0.3s;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    box-sizing: border-box;
    user-select: none; // 禁止文本选择

    &:hover {
      background-color: #ecf5ff;
      border-color: #b3d8ff;
      color: #409eff;
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(64, 158, 255, 0.2);
    }

    &:active {
      background-color: #3a8ee6;
      border-color: #3a8ee6;
      color: #fff;
      transform: translateY(0);
    }

    // 拖拽时的样式
    &.sortable-ghost {
      opacity: 0.5;
      transform: rotate(2deg);
    }

    // 拖拽选中时的样式
    &.sortable-chosen {
      background-color: #e6f7ff;
      border-color: #91d5ff;
    }

    .component-icon {
      width: 62px;
      height: 62px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      margin-bottom: 6px;

      i {
        display: block;
      }
    }

    .component-name {
      font-size: 12px;
      line-height: 1.2;
      font-weight: 500;
    }
  }
  
  .component-item.selected {
    background-color: #f0f9ff;
    border-color: #b3d8ff;
  }
}

// 手风琴面板间距
:deep(.el-collapse-item__content) {
  padding-bottom: 10px;
}

// 组件配置面板样式
.component-config-panel {
  padding: 15px;
  height: calc(100vh - 160px);
  overflow-y: auto;
  
  h3 {
    margin-bottom: 15px;
    color: #333;
    font-size: 16px;
  }
  
  .selected-component-config {
    h4 {
      margin-bottom: 15px;
      color: #409eff;
      font-size: 14px;
    }
    
    .config-item {
      margin-bottom: 15px;
      
      label {
        display: block;
        margin-bottom: 5px;
        font-weight: 500;
        color: #666;
        font-size: 12px;
      }
      
      span {
        color: #333;
        font-size: 12px;
      }
      
      .prop-item, .style-item {
        margin-bottom: 10px;
        
        label {
          margin-bottom: 3px;
          font-size: 11px;
        }
      }
    }
  }
  
  .no-component-selected {
    text-align: center;
    color: #999;
    font-size: 14px;
    margin-top: 50px;
  }
}

// 组件预览样式
.component-preview {
  flex: 1;
}

// 列表项选中样式
.list-group-item.selected {
  background-color: #f0f9ff;
  border-color: #b3d8ff;
}

.no-config {
  text-align: center;
  color: #ccc;
  font-size: 12px;
  padding: 10px;
}
</style>
