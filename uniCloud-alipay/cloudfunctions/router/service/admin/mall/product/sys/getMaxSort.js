'use strict';
module.exports = {
	/**
	 * XXXnameXXX
	 * @url admin/mall/product/sys/getMaxSort 前端调用的url参数地址
	 * data 请求参数
	 * @param {String} params1  参数1
	 */
	main: async (event) => {
		let { data = {}, userInfo, util, filterResponse, originalParam } = event;
		let { customUtil, uniID, config, pubFun, vk, db, _, $ } = util;
		let { uid } = data;
		let res = { code: 0, msg: "" };
		// 业务逻辑开始-----------------------------------------------------------
		res.sort = await vk.baseDao.max({
			dbName: "vk-mall-product", // 表名
			fieldName: "sort", // 需要取最大值的字段名
			whereJson: { // 条件

			}
		});
		// 业务逻辑结束-----------------------------------------------------------
		return res;
	}
}