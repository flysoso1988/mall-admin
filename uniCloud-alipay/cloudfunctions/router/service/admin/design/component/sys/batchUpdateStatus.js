module.exports = {
  /**
   * 批量更新状态
   * @url admin/design/component/sys/batchUpdateStatus 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid } = data;
    let res = { code: 0, msg: "批量更新成功" };
    // 业务逻辑开始-----------------------------------------------------------
    let { ids, status } = data;

    // 参数验证
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return { code: -1, msg: "请选择要操作的组件" };
    }

    if (status !== 0 && status !== 1) {
      return { code: -1, msg: "状态参数错误" };
    }

    const dbName = "vk-design-components";
    // 批量更新状态
    const updateCount = await vk.baseDao.update({
      dbName,
      whereJson: {
        _id: _.in(ids),
      },
      dataJson: {
        status: status,
      },
    });

    if (updateCount === 0) {
      return { code: -1, msg: "批量更新失败" };
    }

    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
