module.exports = {
  /**
   * 批量删除
   * @url admin/design/component/sys/batchDelete 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid } = data;
    let res = { code: 0, msg: "批量删除成功" };
    // 业务逻辑开始-----------------------------------------------------------
    let { ids } = data;

    // 参数验证
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return { code: -1, msg: "请选择要删除的组件" };
    }

    const dbName = "vk-design-components";
    
    // 批量删除
    const deleteCount = await vk.baseDao.delete({
      dbName,
      whereJson: { _id: _.in(ids) }
    });

    if (deleteCount === 0) {
      return { code: -1, msg: "批量删除失败" };
    }

    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
}; 