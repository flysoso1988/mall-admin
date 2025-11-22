<template>
  <view class="page-body">
    <vk-page-header :title="page.title"></vk-page-header>
    <view style="height: 10px"></view>
    <vk-data-form
      v-model="data"
      :rules="form1.rules"
      :action="form1.action"
      :form-type="form1.formType"
      :columns="form1.columns"
      label-width="120px"
      :footer-show="false"
    ></vk-data-form>
    <!-- 页面内容结束 -->
  </view>
</template>

<script>
var that; // 当前页面对象
var vk = uni.vk; // vk实例
var originalForms = {}; // 表单初始化数据

export default {
  data() {
    // 页面数据变量
    return {
      // 页面是否请求中或加载中
      loading: false,
      page: {
        title: "商城设置",
        submitText: "保存",
        pickerOptions: vk.pubfn.elementUtil.datePickerRangeOptions(),
        backPage: "/pages/mall/product/index",
      },
      data: {},
      form1: {
        // 表单请求地址
        action: "",
        // 表单字段显示规则
        columns: [
          { key: "auto_sh_days", title: "自动收货天数", type: "text" },
          { key: "auto_close", title: "自动关闭订单", type: "text" },
          {
            key: "cancod",
            title: "货到付款",
            type: "radio",
            data: [
              { label: "开启", value: 1 },
              { label: "关闭", value: 0 },
            ],
          },
		  {key:"",title:"购物车推荐",type:"radio",data:[{label:"开启",value:1},{label:"关闭",value:0}]},
		  {key:"",title:"退货设置",type:"bar-title"},
		  {key:"refund",title:"退款退货",type:"radio",data:[{label:"开启",value:1},{label:"关闭",value:0}]},
		  {key:"refund",title:"退款图片",type:"radio",data:[{label:"开启",value:1},{label:"关闭",value:0}]},
		  {key:"",title:"详情页显示",type:"bar-title"},
		  {key:"show_price",title:"显示价格",type:"radio",data:[{label:"开启",value:1},{label:"关闭",value:0}]},
        ],
        // 表单验证规则
        rules: {},
        // add 代表添加 update 代表修改
        formType: "",
        // 是否显示表单的弹窗
        show: false,
      },
      // 其他弹窗表单
      formDatas: {},
      // 表单相关结束 -----------------------------------------------------------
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
    // 页面数据初始化函数
    init(options) {
      originalForms["form1"] = vk.pubfn.copyObject(that.form1);
    },
    goBack() {
      vk.navigateBack();
    },
    // 页面跳转
    pageTo(path) {
      vk.navigateTo(path);
    },
    // 表单重置
    resetForm() {
      vk.pubfn.resetForm(originalForms, that);
    },
    // 搜索
    search() {
      that.$refs.table1.search();
    },
    // 刷新
    refresh() {
      that.$refs.table1.refresh();
    },
    // 获取当前选中的行的数据
    getCurrentRow() {
      return that.$refs.table1.getCurrentRow();
    },
    // 监听 - 行的选中高亮事件
    currentChange(val) {
      that.table1.selectItem = val;
    },
    // 当选择项发生变化时会触发该事件
    selectionChange(list) {
      that.table1.multipleSelection = list;
    },
    // 显示添加页面
    addBtn() {
      that.resetForm();
      that.form1.props.action = "template/db_api/sys/add";
      that.form1.props.formType = "add";
      that.form1.props.title = "添加";
      that.form1.props.show = true;
    },
    // 显示修改页面
    updateBtn({ item }) {
      that.form1.props.action = "template/db_api/sys/update";
      that.form1.props.formType = "update";
      that.form1.props.title = "编辑";
      that.form1.props.show = true;
      that.form1.data = item;
    },
    // 删除按钮
    deleteBtn({ item, deleteFn }) {
      deleteFn({
        action: "template/db_api/sys/delete",
        data: {
          _id: item._id,
        },
      });
    },
    // 监听 - 批量操作的按钮点击事件
    batchBtn(index) {
      switch (index) {
        case 1:
          vk.toast("批量操作按钮1");
          break;
        case 2:
          vk.toast("批量操作按钮2");
          break;
        default:
          break;
      }
    },
  },
  // 监听属性
  watch: {},
  // 计算属性
  computed: {},
};
</script>
<style lang="scss" scoped>
.page-body {
}
</style>
