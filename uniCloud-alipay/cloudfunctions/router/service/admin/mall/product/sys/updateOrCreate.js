module.exports = {
  /**
   * 修改数据
   * @url admin/kong/sys/update 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid, mode } = data;
    let res = { code: 0, msg: 'ok' };
    // 业务逻辑开始-----------------------------------------------------------
    let url = mode === 'update' ? 'admin/mall/product/sys/update' : 'admin/mall/product/sys/add';
    let k = 0;
    for (let i = 0; i < data.spec_list.length; i++) {
      let spec = data.spec_list[i];
      for (let j = 0; j < spec.list.length; j++) {
        data['sku_list'][k]['sku_name'] = `${spec.name} / ${spec.list[j].name}`;
        k++;
      }
    }
    res = await vk.callFunction({
      name: 'router',
      url,
      event,
      data,
    });
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
