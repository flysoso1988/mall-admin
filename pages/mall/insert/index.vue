<template>
  <view class="page-body">
    <vk-page-header :title="page.title"></vk-page-header>
    <view class="page-body" v-loading="loading" style="padding-bottom: 40px">
      <vk-data-form
        ref="form1"
        v-model="data"
        :rules="form1.rules"
        :action="form1.action"
        :form-type="form1.formType"
        :columns="form1.columns"
        :before-action="form1.beforeAction"
        :label-width="form1.label"
        :footer-show="false"
      >
        <template v-slot:items="{ form, keyName }">
          <el-button @click="selectProductBtn">选择商品</el-button>
          <view>
            <view>头像{{ form[keyName] }}</view>
          </view>
        </template>
      </vk-data-form>
    </view>
    <view class="page-footer">
      <!-- 页面底部内容开始 -->
      <el-button v-if="page.showBack" plain style="margin-right: 20px; width: 80px" @click="pageBack" :loading="form1.props.loading">
        {{ page.cancelText }}
      </el-button>
      <el-button type="primary" style="width: 80px" @click="submitForm" :loading="loading">{{ page.submitText }}</el-button>
      <!-- 页面底部内容开始 -->
    </view>
    <!-- 页面内容结束 -->
    <selectProduct v-model="formDatas.selectProduct"></selectProduct>
  </view>
</template>

<script>
var that; // 当前页面对象
var vk = uni.vk; // vk实例
var originalForms = {}; // 表单初始化数据
import selectProduct from "./form/selectProduct.vue";
export default {
  components: {
    selectProduct,
  },
  data() {
    // 页面数据变量
    return {
      // 页面是否请求中或加载中
      loading: false,
      page: {
        title: "录入订单",
        submitText: "保存",
        pickerOptions: vk.pubfn.elementUtil.datePickerRangeOptions(),
        backPage: "/pages/mall/product/index",
      },
      // init请求返回的数据
      data: {},
      form1: {
        // 表单请求地址
        action: "admin/mall/order/sys/add",
        // 表单字段显示规则
        columns: [
          {
            key: "user_id",
            title: "会员ID",
            type: "table-select",
            action: "admin/system/user/sys/getList",
            columns: [
              { key: "_id", title: "ID", type: "text", idKey: true },
              { key: "avatar", title: "用户头像", type: "image" },
              { key: "nickname", title: "用户昵称", nameKey: true },
            ],
            queryColumns: [
              { key: "_id", title: "用户ID", type: "text", width: 150, mode: "%%" },
              { key: "name", title: "用户昵称", type: "text", width: 150, mode: "%%" },
              { key: "mobile", title: "手机号", type: "text", width: 150, mode: "%%" },
            ],
          },
          {
            key: "items",
            title: "选择商品",
            type: "table-select",
            action: "admin/mall/product/kh/sku",
            columns: [
              { key: "_id", title: "商品ID", type: "text", idKey: true, hide: true },
              { key: "image", title: "商品封面", type: "image" },
              { key: "name", title: "商品名称", type: "text", nameKey: true },
            ],
            queryColumns: [
              { key: "_id", title: "商品ID", type: "text", width: 150, mode: "%%" },
              { key: "name", title: "商品名称", type: "text", width: 150, mode: "%%" },
            ],
            multiple: true,
          },
          { key: "total", title: "商品总价", type: "money" },
          { key: "name", title: "收货人姓名", type: "text" },
          { key: "tel", title: "收货人电话", type: "text" },
          { key: "map", title: "收货地址", type: "map" },
          { key: "fright_type", title: "配送方式", type: "text" },
          { key: "fright_fee", title: "配送费", type: "money" },
          { key: "pay_type", title: "支付方式", type: "text" },
          { key: "pay_fee", title: "支付金额", type: "money" },
        ],
        // 表单验证规则
        rules: {},
        beforeAction: (formData) => {
          // 可在此处修改 formData 后返回 formData，若在此处return false，则表单不触发提交请求。
          console.log(formData);

          return false;
          return formData;
        },
        label: "120px",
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
    // 页面跳转
    pageTo(path) {
      vk.navigateTo(path);
    },
    // 表单重置
    resetForm() {
      vk.pubfn.resetForm(originalForms, that);
    },
    // 表单提交
    submitForm() {
      that.$refs.form1.submitForm();
    },
    formSuccess(res) {
      vk.setVuex("$user.mchInfo", res.data.mchInfo);
    },
    selectProductBtn() {
      vk.pubfn.openForm("selectProduct", { a: "a" });
    },
  },
  // 监听属性
  watch: {},
  // 计算属性
  computed: {},
};
</script>
<style lang="scss" scoped></style>
