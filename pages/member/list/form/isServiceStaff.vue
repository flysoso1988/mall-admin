<template>
	<vk-data-dialog
		v-model="value.show"
		:title="page.title"
		:top="page.top"
		:width="page.width"
		:close-on-click-modal="true"
		mode="form"
		@open="onOpen"
		@closed="onClose"
	>
		<!-- 页面主体内容开始 -->
		<vk-data-form
			ref="form1"
			v-model="form1.data"
			:form-type="value.mode"
			:rules="form1.props.rules"
			:action="form1.props.action"
			:columns="form1.props.columns"
			:loading.sync="form1.props.loading"
			:labelWidth="form1.props.labelWidth"
			:show-cancel="page.showCancel"
			:cancel-text="page.cancelText"
			:submit-text="page.submitText"
			@success="onFormSuccess"
		></vk-data-form>
		<!-- 页面主体内容结束 -->
	</vk-data-dialog>
</template>

<script>
var that; // 当前页面对象
var vk = uni.vk; // vk实例
export default {
	props: {
		value: {
			Type: Object,
			default: function() {
				return {
					show: false,
					mode: "",
					item: {}
				};
			}
		}
	},
	data: function() {
		// 组件创建时,进行数据初始化
		return {
			page: {
				title: "设为客服",
				submitText: "确定",
				cancelText: "关闭",
				showCancel: true,
				top: "7vh",
				width: "600px"
			},
			form1: {
				// 表单请求数据，此处可以设置默认值
				data: {},
				// 表单属性
				props: {
					// 表单请求地址
					action: "admin/business/sys.user.updateUserBaseInfo",
					// 表单字段显示规则
					columns: [
						{
							key: "is_service_staff",
							title: "设为客服",
							type: "switch",
							activeValue: 1,
							inactiveValue: 0
						},
						{
							key: "service_staff_introduction",
							title: "客服介绍",
							type: "text",
							placeholder: "一句话介绍一下该客服"
						},
						{
							key: "social_info",
							title: "社交信息",
							type: "object",
							columns: [
								{ key: "mobile", title: "手机号", type: "text" },
								{ key: "weixin_no", title: "微信号", type: "text" },
								{ key: "weixin_qrcode", title: "微信二维码", type: "image", limit: 1 }
							]
						}
					],
					// 表单验证规则
					rules: {
						"social_info.mobile": [
							// 必须是手机号格式
							{
								validator: vk.pubfn.validator("mobile"),
								message: "手机号格式错误",
								trigger: "blur"
							}
						],
						service_staff_introduction: [
							{ min: 0, max: 30, message: "长度在 0 到 30 之间", trigger: "blur" }
						]
					},
					// 左侧label的宽度
					labelWidth: "100px"
				}
			}
		};
	},
	mounted() {
		that = this;
		that.init();
	},
	methods: {
		// 初始化
		init() {
			let { value } = that;
			that.$emit("input", value);
		},
		// 监听 - 页面打开
		onOpen() {
			that = this;
			let { item = {} } = that.value;
			// 每次打开时，重新设置表单的值 = value.item 的值，item通过 vk.pubfn.openForm('表单名',{ item:{ _id:"1" } }) 传递值
			that.form1.data = {
				_id: item._id,
				is_service_staff: item.is_service_staff,
				service_staff_introduction: item.service_staff_introduction,
				social_info: item.social_info
			};
		},
		// 监听 - 页面关闭
		onClose() {
			//that.$refs.form1.resetForm(); // 关闭时，重置表单
		},
		// 监听 - 提交成功后
		onFormSuccess() {
			that.value.show = false; // 关闭页面
			vk.pubfn.objectAssignForVue(that.value.item, that.form1.data, that);
			that.$emit("success");
		}
	},
	watch: {
	
	},
	// 计算属性
	computed: {}
};
</script>

<style lang="scss" scoped></style>
