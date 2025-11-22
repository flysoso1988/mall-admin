<template>
  <view class="page-body">
    <!-- 页面内容开始 -->

    <!-- 表格搜索组件开始 -->
    <vk-data-table-query v-model="queryForm1.formData" :columns="queryForm1.columns" @search="search"></vk-data-table-query>
    <!-- 表格搜索组件结束 -->

    <!-- 自定义按钮区域开始 -->
    <view>
      <el-row>
        <el-button type="success" size="small" icon="el-icon-circle-plus-outline" @click="addBtn">添加</el-button>
        <!-- 批量操作 -->
        <el-dropdown v-if="table1.multipleSelection" :split-button="false" trigger="click" @command="batchBtn">
          <el-button type="danger" size="small" style="margin-left: 20rpx" :disabled="table1.multipleSelection.length === 0">
            批量操作<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item :command="1">批量操作1</el-dropdown-item>
            <el-dropdown-item :command="2">批量操作2</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </el-row>
    </view>
    <!-- 自定义按钮区域结束 -->

    <!-- 表格组件开始 -->
    <vk-data-table
			ref="table1"
			:action="table1.action"
			:columns="table1.columns"
			:query-form-param="queryForm1"
			:right-btns="['more']"
			:right-btns-more="table1.rightBtnsMore"
			:custom-right-btns="table1.customRightBtns"
			right-btns-align="right"
			size="mini"
			:selection="true"
			:left-fixed="false"
			:right-fixed="false"
			:row-no="true"
			:pagination="true"
			@current-change="currentChange"
			@selection-change="selectionChange"
		>
			<template v-slot:goods_sku_list="{ row, column, index }">
				<view>
					<view v-if="row.type == 'recharge'">
						<view style="display: flex;align-items: center;">
							<view style="width: 40px;">
								<el-image style="width: 40px; height: 40px;" :src="row.app_info.app_logo"></el-image>
							</view>
							<view style="margin-left: 8px;flex: 1;">
								<view style="white-space:initial">
									<text>余额</text>
									<text style="margin-left: 2px;">× {{ row.amount_info.recharge_balance }}</text>
								</view>
								<view>
									<text style="color: #f2303e;">￥{{ row.amount_info.used_cash_amount }}</text>
									<el-popconfirm v-if="[1,2,3].indexOf(row.status) > -1" title="退款后，余额和返佣会自动扣除，但现金需要人工操作退款，是否退款？" @confirm="rechargeRefund(row)">
										<el-button slot="reference" size="mini" style="margin-left: 10px;" type="text">主动退款</el-button>
									</el-popconfirm>
								</view>
							</view>
						</view>
					</view>
					<view v-else>
						<view style="display: flex;align-items: center;" :style="{marginTop: index > 0 ? '8px' :'0px'}" v-for="(item,index) in row.goods_sku_list" :key="index">
							<view style="width: 40px;">
								<el-image style="width: 40px; height: 40px;" :src="item.image"></el-image>
							</view>
							<view style="margin-left: 8px;flex: 1;">
								<view style="white-space:initial">
									<text class="text-two">{{ item.goods_name }}</text>
									<text style="color: #aaaaaa;">{{ item.sku_name }}</text>
									<text style="margin-left: 2px;">× {{ item.buy_num }}</text>
								</view>
								<view >
									<text style="color: #f2303e;">￥{{ vk.pubfn.priceFilter(item.real_price) }}</text>
								</view>
								<view style="font-size: 12px;display: flex;flex-wrap: wrap;">
									<el-tag type="danger" effect="dark" size="mini" v-if="item.vip_discount_amount > 0" style="padding: 0 4px;transform: scale(0.9); ">会员价</el-tag>
									<el-tag type="danger" effect="dark" size="mini" v-if="item.coupon_discount_amount > 0" style="padding: 0 4px;transform: scale(0.9); ">券</el-tag>
									<el-tag type="danger" effect="dark" size="mini" v-if="item.integral_discount_amount" style="padding: 0 4px;transform: scale(0.9); ">积分</el-tag>
									<el-tag type="danger" effect="dark" size="mini" v-if="item.is_seckill === 1" style="padding: 0 4px;transform: scale(0.9); ">秒杀</el-tag>
									<el-tag type="danger" effect="dark" size="mini" v-if="item.group_buy_discount_price" style="padding: 0 4px;transform: scale(0.9); ">拼团</el-tag>
								</view>
							</view>
						</view>
					</view>
				</view>

			</template>
			<template  v-slot:amount_info="{ row, column, index }">
				<view style="display:grid; grid-template-columns: 40px 60px 40px 60px;" v-if="row.is_group_buy_order">
					<view>原价 : </view><view>{{ $fn.priceFilter(row.amount_info.total_amount,'-') }}</view><view>应付 : </view><view>{{ $fn.priceFilter(row.amount_info.should_payment_amount,'-') }}</view>
					<view>拼团 : </view><view>{{ $fn.priceFilter(row.amount_info.group_buy_cut_price,'-') }}</view><view>现金 : </view><view>{{ $fn.priceFilter(row.amount_info.used_cash_amount,'-') }}</view>
					<view>优惠 : </view><view>{{ $fn.priceFilter(row.discount_info.total_discount,'-') }}</view><view>余额 : </view><view>{{ $fn.priceFilter(row.amount_info.used_balance_amount,'-') }}</view>
					<view>快递 : </view><view>{{ $fn.priceFilter(row.amount_info.original_express_amount,'-') }}</view><view>退款 : </view><view>{{ $fn.priceFilter(row.amount_info.refund_amount,'-') }}</view>
					<view>折扣 : </view><view>{{ $fn.discountFilter(row.discount_info.real_discount) }}</view>
				</view>
				<view style="display:grid; grid-template-columns: 40px 60px 40px 60px;"  v-else-if="row.has_seckill">
					<view>原价 : </view><view>{{ $fn.priceFilter(row.amount_info.total_amount,'-')  }}</view><view>应付 : </view><view>{{ $fn.priceFilter(row.amount_info.should_payment_amount,'-') }}</view>
					<view>秒杀 : </view><view>{{ $fn.priceFilter(row.amount_info.seckill_cut_price,'-') }}</view><view>现金 : </view><view>{{ $fn.priceFilter(row.amount_info.used_cash_amount,'-') }}</view>
					<view>优惠 : </view><view>{{ $fn.priceFilter(row.discount_info.total_discount,'-') }}</view><view>余额 : </view><view>{{ $fn.priceFilter(row.amount_info.used_balance_amount,'-') }}</view>
					<view>快递 : </view><view>{{ $fn.priceFilter(row.amount_info.original_express_amount,'-') }}</view><view>退款 : </view><view>{{ $fn.priceFilter(row.amount_info.refund_amount,'-') }}</view>
					<view>折扣 : </view><view>{{ $fn.discountFilter(row.discount_info.real_discount) }}</view>
				</view>
				<view style="display:grid; grid-template-columns: 40px 60px 40px 60px;"  v-else-if="row.is_integral">
					<view>原价 : </view><view>{{ $fn.priceFilter(row.amount_info.total_amount,'-')  }}</view><view>应付 : </view><view>{{ $fn.priceFilter(row.amount_info.should_payment_amount,'-') }}</view>
					<view>积分 : </view><view>{{ $fn.priceFilter(row.amount_info.use_integral,'-') }}</view><view>现金 : </view><view>{{ $fn.priceFilter(row.amount_info.used_cash_amount,'-') }}</view>
					<view>优惠 : </view><view>{{ $fn.priceFilter(row.discount_info.total_discount,'-') }}</view><view>余额 : </view><view>{{ $fn.priceFilter(row.amount_info.used_balance_amount,'-') }}</view>
					<view>快递 : </view><view>{{ $fn.priceFilter(row.amount_info.original_express_amount,'-') }}</view><view>退款 : </view><view>{{ $fn.priceFilter(row.amount_info.refund_amount,'-') }}</view>
					<view>折扣 : </view><view>{{ $fn.discountFilter(row.discount_info.real_discount) }}</view>
				</view>
				<view style="display:grid; grid-template-columns: 40px 60px 40px 60px;" v-else>
					<!-- 此处的快递费用要显示原始快递费用,因为优惠金额包含了快递的优惠金额 -->
					<view>商品 : </view><view>{{ $fn.priceFilter(row.amount_info.goods_amount,'-')  }}</view><view>应付 : </view><view>{{ $fn.priceFilter(row.amount_info.should_payment_amount,'-') }}</view>
					<view>快递 : </view><view>{{ $fn.priceFilter(row.amount_info.original_express_amount,'-') }}</view><view>现金 : </view><view>{{ $fn.priceFilter(row.amount_info.used_cash_amount,'-') }}</view>
					<view>优惠 : </view><view>{{ $fn.priceFilter(row.discount_info.total_discount,'-') }}</view><view>余额 : </view><view>{{ $fn.priceFilter(row.amount_info.used_balance_amount,'-') }}</view>
					<view>折扣 : </view><view>{{ $fn.discountFilter(row.discount_info.real_discount) }}</view><view>退款 : </view><view>{{ $fn.priceFilter(row.amount_info.refund_amount,'-') }}</view>
				</view>
			</template>
		</vk-data-table>
    <!-- 表格组件结束 -->

    <!-- 添加或编辑的弹窗开始 -->
    <vk-data-dialog v-model="form1.props.show" :title="form1.props.title" width="500px" mode="form" :close-on-click-modal="false">
      <vk-data-form
        v-model="form1.data"
        :rules="form1.props.rules"
        :action="form1.props.action"
        :form-type="form1.props.formType"
        :columns="form1.props.columns"
        label-width="120px"
        @success="
          form1.props.show = false;
          refresh();
        "
      ></vk-data-form>
    </vk-data-dialog>
    <!-- 添加或编辑的弹窗结束 -->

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
      // init请求返回的数据
      data: {},
      // 表格相关开始 -----------------------------------------------------------
      table1: {
        // 表格数据请求地址
        action: "admin/mall/order/sys/getList",
        // 表格字段显示规则
        columns: [
          {
            key: "goods_sku_list",
            title: "商品信息",
            type: "text",
            minWidth: 210,
            align: "left",
            showOverflowTooltip: false,
            show: ["row"],
            formatter: function (val = [], row, column, index) {
              let str = "";
              val.map((item, index) => {
                let goods_name = item.goods_name;
                if (item.sku_name !== "默认") {
                  goods_name = `${item.goods_name}（${item.sku_name}）`;
                }
                str += `${goods_name}*${item.buy_num} `;
              });
              return str;
            },
          },
          {
            key: "order_info",
            title: "订单信息",
            type: "group",
            minWidth: 250,
            showOverflowTooltip: false,
            showOverflowTooltip: false,
            columns: [
              { key: "order_no", title: "订单编号", type: "text" },
              {
                key: "status",
                title: "订单状态",
                type: "tag",
                size: "mini",
                formatter: function (val, row, column, index) {
                  let list = [
                    { value: -4, label: "已关闭", tagType: "info" },
                    { value: -3, label: "已全额退款", tagType: "info" },
                    { value: -2, label: "申请退款中", tagType: "danger" },
                    { value: -1, label: "已取消", tagType: "info" },
                    { value: 0, label: "未付款", tagType: "info" },
                    { value: 1, label: "已付款", tagType: "success" },
                    { value: 2, label: "准备发货中", tagType: "success" },
                    { value: 3, label: "已部分发货", tagType: "warning" },
                    { value: 4, label: "已全部发货", tagType: "success" },
                    { value: 5, label: "已收货", tagType: "success" },
                    { value: 6, label: "已完成", tagType: "success" },
                  ];
                  if (row.order_type == 1) {
                    list = [
                      { value: -4, label: "已关闭", tagType: "info" },
                      { value: -3, label: "已全额退款", tagType: "info" },
                      { value: -2, label: "申请退款中", tagType: "danger" },
                      { value: -1, label: "已取消", tagType: "info" },
                      { value: 0, label: "未付款", tagType: "info" },
                      { value: 4, label: "待核销", tagType: "success" },
                      { value: 5, label: "已核销", tagType: "success" },
                      { value: 6, label: "已完成", tagType: "success" },
                    ];
                  }
                  let item = vk.pubfn.getListItem(list, "value", val);
                  return { val: item.label, tagType: item.tagType };
                },
              },
              { key: "pay_time", title: "付款时间", type: "time", defaultValue: "-" },
              { key: "buyer_remark", title: "买家留言", type: "text", style: "color:#f56c6c" },
              { key: "seller_remark", title: "商家备注", type: "text", style: "color:#e6a23c" },
              { key: "seller_note", title: "商家笔记", type: "text", style: "color:#e6a23c" },
            ],
          },
          {
            key: "buyer_info",
            title: "买家信息",
            type: "group",
            minWidth: 140,
            align: "left",
            showOverflowTooltip: false,
            columns: [
              {
                key: "buyer_info.avatar",
                title: "头像",
                type: "avatar",
                shape: "square",
                imageWidth: 40,
                buttons: [
                  {
                    title: "查看",
                    type: "text",
                    show: ["row"], // 在表格行内和详情页弹窗内展示此按钮
                    click: function (obj) {
                      uni.vk.navigateTo(`/pages/user/list?_id=${obj.row.user_id}`);
                    },
                  },
                ],
              },
              { key: "buyer_info.nickname", title: "昵称", type: "text" },
              {
                key: "pay_type",
                title: "付款",
                type: "select",
                data: [
                  { value: "wxpay", label: "微信" },
                  { value: "alipay", label: "支付宝" },
                  { value: "balance", label: "余额" },
                  { value: "offline", label: "线下支付" },
                  { value: "none", label: "无需支付" },
                ],
              },
            ],
          },
          {
            key: "amount_info",
            title: "金额（元）",
            type: "object",
            minWidth: 220,
            show: ["row"],
            showOverflowTooltip: false,
            columns: [
              { key: "total_amount", title: "原价", type: "money", defaultValue: "-" },
              { key: "should_payment_amount", title: "应付", type: "money", defaultValue: "-" },
              { key: "payment_amount", title: "实付", type: "money", defaultValue: "-" },
              { key: "express_amount", title: "快递", type: "money", defaultValue: 0 },
            ],
          },
          {
            key: "express_info",
            title: "收货地址",
            type: "object",
            minWidth: 200,
            align: "left",
            showOverflowTooltip: false,
            columns: [
              { key: "formatted_address", title: "收货地址", type: "text", defaultValue: "-", show: ["none"] },
              { key: "position", title: "地区", type: "address", defaultValue: "-" },
              { key: "position.address", title: "街道", type: "text" },
              { key: "receiver_name", title: "姓名", type: "text" },
              { key: "receiver_mobile", title: "手机", type: "text", defaultValue: "-" },
            ],
          },
          {
            key: "fx_info",
            title: "分销信息",
            type: "group",
            minWidth: 190,
            align: "left",
            showOverflowTooltip: false,
            columns: [
              {
                key: "fx.settlement_status",
                title: "结算状态",
                type: "tag",
                size: "mini",
                data: [
                  { value: 0, label: "未结算", tagType: "info" },
                  { value: 1, label: "已结算", tagType: "success" },
                  { value: 2, label: "不结算", tagType: "danger" },
                ],
                buttons: [
                  {
                    title: "奖励明细",
                    type: "text",
                    show: ["row"],
                    showRule: function (formData) {
                      return formData.fx.settlement_status === 1 ? true : false;
                    },
                    click: function (options) {
                      vk.pubfn.openForm("userRecords", { item: options.formData });
                    },
                  },
                ],
              },
              { key: "fx.plan_exec_time", title: "计划结算", type: "time" },
              { key: "fx.settlement_time", title: "实际结算", type: "time" },
              {
                key: "inviterUserInfo.nickname",
                title: "上级",
                type: "text",
                formatter: function (val, row, column, index) {
                  let str = "归属系统";
                  if (row.inviterUserInfo) {
                    str = row.inviterUserInfo.nickname;
                    if (row.inviterUserInfo.comment) {
                      str += `（${row.inviterUserInfo.comment}）`;
                    }
                  }
                  return str;
                },
              },
              { key: "inviterUserInfo._id", title: "上级ID", type: "text" },
            ],
          },
        ],
        rightBtnsMore: [
          {
            title: "查看订单详情",
            onClick: (item) => {
              //that.$refs.table1.showDetail(item);
              vk.pubfn.openForm("orderDetail", { item });
            },
          },
          {
            title: "查看快递物流",
            onClick: (item) => {
              vk.pubfn.openForm("express", { item });
            },
            show: (item) => {
              return [3, 4, 5, 6].indexOf(item.status) > -1 && item.order_type === 0; // 只有已发货订单才可以查看快递信息
            },
          },
          {
            title: "修改收货信息",
            onClick: (item) => {
              vk.pubfn.openForm("updateReceiverInfo", { item });
            },
            show: (item) => {
              return item.order_type === 0; // 只有实物商品订单才可以修改收货地址
            },
          },
          {
            title: "修改商家备注",
            onClick: (item) => {
              vk.pubfn.openForm("updateRemark", { item });
            },
          },
          {
            title: "订单主动退款",
            onClick: (item) => {
              vk.pubfn.openForm("orderRefund", { item });
            },
            show: (item) => {
              return [1, 2, 3, 4, 5].indexOf(item.status) > -1; // 只有已付款订单才可以退款(已完成的订单不可以退款)
            },
          },
          {
            title: "订单主动改价",
            onClick: (item) => {
              vk.pubfn.openForm("updatePrice", { item });
            },
            show: (item) => {
              return item.status === 0; // 只有未付款订单才可以改价
            },
          },
          {
            title: "修改发货信息",
            onClick: (item) => {
              vk.pubfn.openForm("orderSend", { item });
            },
            show: (item) => {
              return [4, 5, 6].indexOf(item.status) > -1 && item.order_type === 0; // 只有已发货的订单才可以修改发货信息
            },
          },
        ],
        customRightBtns: [
          {
            title: "发货",
            type: "primary",
            icon: "el-icon-edit",
            onClick: (item) => {
              vk.pubfn.openForm("orderSend", { item });
            },
            show: (item) => {
              return item.enable_delivery && [1, 2, 3].indexOf(item.status) > -1; // 只有标记为可发货的订单才可以发货
            },
          },
          {
            title: "处理",
            type: "warning",
            icon: "el-icon-edit",
            onClick: (item) => {
              vk.pubfn.openForm("orderRefundExamine", { item });
            },
            show: (item) => {
              return [-2].indexOf(item.status) > -1; // 只有标记退款申请中的订单才可以同意退款
            },
          },
        ],
        // 多选框选中的值
        multipleSelection: [],
        // 当前高亮的记录
        selectItem: "",
      },
      // 表格相关结束 -----------------------------------------------------------
      // 表单相关开始 -----------------------------------------------------------
      // 查询表单请求数据
      queryForm1: {
        // 查询表单数据源，可在此设置默认值
        formData: {},
        // 查询表单的字段规则 fieldName:指定数据库字段名,不填默认等于key
        columns: [
          { key: "remark", title: "备注", type: "text", width: 160, mode: "%%" },
          { key: "_add_time", title: "添加时间", type: "datetimerange", width: 400, mode: "[]" },
        ],
      },
      form1: {
        // 表单请求数据，此处可以设置默认值
        data: {},
        // 表单属性
        props: {
          // 表单请求地址
          action: "",
          // 表单字段显示规则
          columns: [{ key: "text", title: "金额", type: "text", placeholder: "请输入xxx" }],
          // 表单验证规则
          rules: {},
          // add 代表添加 update 代表修改
          formType: "",
          // 是否显示表单的弹窗
          show: false,
        },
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
      that.form1.props.action = "admin/mall/order/sys/add";
      that.form1.props.formType = "add";
      that.form1.props.title = "添加";
      that.form1.props.show = true;
    },
    // 显示修改页面
    updateBtn({ item }) {
      that.form1.props.action = "admin/mall/order/sys/update";
      that.form1.props.formType = "update";
      that.form1.props.title = "编辑";
      that.form1.props.show = true;
      that.form1.data = item;
    },
    // 删除按钮
    deleteBtn({ item, deleteFn }) {
      deleteFn({
        action: "admin/mall/order/sys/delete",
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
