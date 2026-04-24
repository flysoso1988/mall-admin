module.exports = {
  /**
   * 查询单条记录
   * @url admin/design/component/sys/getInfo 前端调用的url参数地址
   * data 请求参数 说明
   * @param {String} _id 记录ID
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   * @param {Object} info 返回数据
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let res = { code: 0, msg: '' };
    // 业务逻辑开始 -----------------------------------------------------------

    const dbName = 'vk-design-components';
    const { _id } = data;

    if (!_id) {
      return { code: -1, msg: 'ID不能为空' };
    }

    res.data = await vk.baseDao.findById({
      dbName,
      id: _id,
    });

    // 业务逻辑结束 -----------------------------------------------------------
    return res;
  },
};
