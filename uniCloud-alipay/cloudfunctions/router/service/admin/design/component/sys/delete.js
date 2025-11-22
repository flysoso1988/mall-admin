module.exports = {
  /**
   * 数据删除
   * @url admin/design/component/sys/delete 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
		let { data = {}, userInfo, util, filterResponse, originalParam } = event;
		let { customUtil, uniID, config, pubFun, vk , db, _ } = util;
		let { uid } = data;
		let res = { code : 0, msg : '删除成功' };
    // 业务逻辑开始-----------------------------------------------------------
		let { _id } = data;
		if(vk.pubfn.isNull(_id)){
			return { code : -1, msg : '组件ID不能为空' };
		}
		let dbName = "vk-design-components";
		let deleteRes = await vk.baseDao.deleteById({
			dbName,
			id:_id
		});

		if (deleteRes.code == 0) {
			return { code: -1, msg: "删除失败" };
		}
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  }

}
