<template>
  <div
    class="el-page-header"
    style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f6f6f6; padding-bottom: 14px"
  >
    <div class="el-page-header__left" @click="goBack">
      <i class="el-icon-back"></i>
      <div class="el-page-header__title">返回</div>
    </div>
    <div class="el-page-header__content" style="flex:1;font-size: 14px;text-align: left;">{{ title }}</div>
    <div class="el-page-header__right">
      <slot name="right"></slot>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    title: {
      type: String,
      default: "",
    },
  },
  methods: {
    goBack() {
      this.$emit("back");
    },
  },
};
</script>
