<template>
  <view class="dynamic-component">
    <!-- 直接使用v-html渲染模板字符串 -->
    <view 
      v-if="componentData.template" 
      class="template-container"
      :style="componentData.style || {}"
      v-html="compiledTemplate"
    ></view>
    
    <!-- 如果没有模板，显示组件信息 -->
    <view v-else class="no-template">
      <text>{{ componentData.name || '未知组件' }}</text>
      <text v-if="componentData.key">组件标识: {{ componentData.key }}</text>
      <text v-if="componentData.component">组件类型: {{ componentData.component }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'DynamicComponent',
  props: {
    componentData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      compiledTemplate: ''
    };
  },
  watch: {
    componentData: {
      handler(newVal) {
        this.compileTemplate(newVal);
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    compileTemplate(componentData) {
      if (!componentData.template) {
        this.compiledTemplate = '';
        return;
      }

      try {
        // 获取模板字符串
        let template = componentData.template;
        
        // 替换模板中的变量占位符
        template = this.replaceTemplateVariables(template, componentData);
        
        this.compiledTemplate = template;
      } catch (error) {
        console.error('模板编译错误:', error);
        this.compiledTemplate = `<div style="color: red; padding: 10px;">模板编译错误: ${error.message}</div>`;
      }
    },
    
    replaceTemplateVariables(template, componentData) {
      // 由于数据库中的模板包含Vue语法，而v-html无法执行Vue语法
      // 我们采用简化的方式：显示组件的基本信息而不是尝试渲染Vue模板
      
      // 如果模板包含复杂的Vue语法，我们显示简化的预览
      if (template.includes('v-for') || template.includes('v-if') || template.includes('v-bind') || template.includes(':')) {
        return this.renderSimplifiedPreview(componentData);
      }
      
      // 对于简单的模板，尝试进行基本的文本替换
      let result = template;
      
      // 替换常见的变量
      const variables = ['text', 'name', 'title', 'amount', 'price', 'originalPrice', 'condition', 'validTime', 'buttonText', 'submitText'];
      variables.forEach(variable => {
        if (componentData.props && componentData.props[variable]) {
          const regex = new RegExp(`\\{\\{\\s*${variable}\\s*\\}\\}`, 'g');
          result = result.replace(regex, componentData.props[variable]);
        }
      });
      
      // 替换src属性
      if (componentData.props && componentData.props.src) {
        result = result.replace(/src="[^"]*"/g, `src="${componentData.props.src}"`);
      }
      
      // 替换image属性
      if (componentData.props && componentData.props.image) {
        result = result.replace(/src="[^"]*"/g, `src="${componentData.props.image}"`);
      }
      
      return result;
    },
    
    renderSimplifiedPreview(componentData) {
      // 根据组件类型显示简化的预览
      const componentType = componentData.key || componentData.component || 'unknown';
      
      switch (componentType) {
        case 'text-display':
          return `<div class="text-preview" style="padding: 10px; background: #f5f5f5; border-radius: 4px;">
                    <span>${(componentData.props && componentData.props.text) || '文本内容'}</span>
                  </div>`;
        
        case 'image-display':
          return `<div class="image-preview" style="padding: 10px; background: #f5f5f5; border-radius: 4px;">
                    <img src="${(componentData.props && componentData.props.src) || '/static/logo.png'}" style="max-width: 100%; height: auto;" />
                  </div>`;
        
        case 'button-component':
          return `<div class="button-preview" style="padding: 10px; background: #f5f5f5; border-radius: 4px;">
                    <button style="background: #007bff; color: white; padding: 8px 16px; border: none; border-radius: 4px;">
                      ${(componentData.props && componentData.props.text) || '按钮'}
                    </button>
                  </div>`;
        
        case 'banner-swiper':
          return `<div class="banner-preview" style="padding: 10px; background: #f5f5f5; border-radius: 4px;">
                    <div style="background: #ddd; height: 100px; display: flex; align-items: center; justify-content: center;">
                      轮播图组件
                    </div>
                  </div>`;
        
        case 'product-card':
          return `<div class="product-preview" style="padding: 10px; background: #f5f5f5; border-radius: 4px;">
                    <div style="background: #ddd; height: 80px; margin-bottom: 10px;"></div>
                    <div>${(componentData.props && componentData.props.name) || '商品名称'}</div>
                    <div style="color: red;">¥${(componentData.props && componentData.props.price) || '99.00'}</div>
                  </div>`;
        
        default:
          return `<div class="default-preview" style="padding: 10px; background: #f5f5f5; border-radius: 4px; text-align: center;">
                    <span>${componentData.name || '未知组件'}</span>
                  </div>`;
      }
    },
    
    escapeHtml(text) {
      if (text === null || text === undefined) {
        return '';
      }
      
      const map = {
        '&': '&',
        '<': '<',
        '>': '>',
        '"': '"',
        "'": '&#039;'
      };
      
      return String(text).replace(/[&<>"']/g, function(m) {
        return map[m];
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.dynamic-component {
  width: 100%;
  min-height: 50px;
  
  .template-container {
    width: 100%;
    
    // 确保模板内容正确显示
    ::v-deep img {
      max-width: 100%;
      height: auto;
    }
    
    ::v-deep .el-button {
      margin: 5px;
    }
    
    ::v-deep .text-component {
      padding: 10px;
    }
    
    ::v-deep .image-component {
      padding: 10px;
      
      img {
        width: 100%;
        height: auto;
      }
    }
  }
  
  .no-template {
    padding: 15px;
    text-align: center;
    background-color: #f5f5f5;
    border: 1px dashed #ccc;
    border-radius: 4px;
    
    text {
      display: block;
      margin-bottom: 5px;
      color: #666;
      font-size: 14px;
    }
  }
}
</style>