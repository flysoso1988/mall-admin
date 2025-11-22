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
let that; // 当前页面对象
let vk = uni.vk; // vk实例
export default {
	props: {
		value: {
			type: Object,
			default: function() {
				return {
					show: false,
					mode: "",
					goods_ids:[],
					categoryList:[]
				};
			}
		}
	},
	data: function() {
		// 组件创建时，进行数据初始化
		return {
			page: {
				title: "批量修改商品分类",
				submitText: "修改",
				cancelText: "关闭",
				showCancel: true,
				top: "7vh",
				width: "600px"
			},
			form1: {
				// 表单请求数据，此处可以设置默认值
				data: {
					goods_ids:[],
					type:1,
					category_ids:[]
				},
				// 表单属性
				props: {
					// 表单请求地址
					action: "admin/business/sys.goods.updateCategory",
					// 表单字段显示规则
					columns: [
						{
						  key:"type", title:"分类添加方式", type:"radio",
						  data:[
						    { value:1, label:"替代原有分类" },
						    { value:2, label:"新增选中分类" }
						  ]
						},
						{
							key:"category_ids", title:"选择分类", type:"cascader", width:600,
							action:"admin/business/sys.goodsCategory.kh_getList",
							props:{
								list:"rows",
								value:"_id",
								label:"name",
								children:"children",
								checkStrictly:true,
								emitPath:false,
								multiple:true
							}
						},
					],
					// 表单验证规则
					rules: {

					},
					// 左侧label的宽度
					labelWidth: "100px",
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
			let { goods_ids,  categorylist } = that.value;
			// 每次打开时，重新设置表单的值 = value.item 的值，item通过 vk.pubfn.openForm('表单名',{ item:{ _id:"1" } }) 传递值
			//that.form1.data = vk.pubfn.copyObject(item);
			that.form1.data.goods_ids = goods_ids;
		},
		// 监听 - 页面关闭
		onClose() {
			//that.$refs.form1.resetForm(); // 关闭时，重置表单
		},
		// 监听 - 提交成功后
		onFormSuccess() {
			that.value.show = false; // 关闭页面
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
