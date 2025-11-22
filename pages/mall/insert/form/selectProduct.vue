<template>
  <vk-data-dialog v-model="value.show" :title="page.title" :top="page.top" :width="page.width" @open="onOpen" @closed="onClose">
    <vk-data-table :action="table1.action" :columns="table1.columns" :selection="true"></vk-data-table>
  </vk-data-dialog>
</template>
<script>
var that; // 当前页面对象
var vk = uni.vk; // vk实例
export default {
  props: {
    value: {
      type: Object,
      default: function () {
        return {
          show: false,
          mode: "",
          item: "",
        };
      },
    },
  },
  data: function () {
    // 组件创建时,进行数据初始化
    return {
      page: {
        title: "选择商品",
        submitText: "确定",
        cancelText: "关闭",
        showCancel: true,
        top: "7vh",
        width: "800px",
        loading: false,
      },
      table1: {
        action:"admin/mall/product/sys/getSkuList",
        columns: [
          { key: "name", title: "商品名称", type: "text", width: 150},
          {key:"sku_name",title:"规格名称",type:"text"},
          { key: "price", title: "价格", type: "money" },
          { key: "stock", title: "库存", type: "text" },
        ],
      }
    };
  },
  methods: {
    onOpen() {
      this.page.loading = true;
    },
    onClose() {},
  },
};
</script>
