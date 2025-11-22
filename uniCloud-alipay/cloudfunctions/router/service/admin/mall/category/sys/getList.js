module.exports = {
  /**
   * 查询多条记录 分页
   * @url admin/kong/sys/getList 前端调用的url参数地址
   * data 请求参数 说明
   * @param {Number}         pageIndex 当前页码
   * @param {Number}         pageSize  每页显示数量
   * @param {Array<Object>}  sortRule  排序规则
   * @param {object}         formData  查询条件数据源
   * @param {Array<Object>}  columns   查询条件规则
   * res 返回参数说明
   * @param {Number}         code      错误码，0表示成功
   * @param {String}         msg       详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid } = data;
    let res = { code: 0, msg: "" };
    // 业务逻辑开始-----------------------------------------------------------
    let dbName = "vk-mall-category";
    res = await vk.baseDao.getTableData({
      dbName,
      data,
      whereJson: {
        parent_id: _.or(_.eq(""), _.eq(null))
      },
      treeProps: {
        id: "_id", // 唯一标识字段，默认为 _id
        parent_id: "parent_id", // 父级标识字段，默认为 parent_id
        children: "children", // 自定义返回的下级字段名，默认为 children
        level: 3, // 每一级最大返回的数据。
        sortArr: [{ name: "sort", type: "asc" }],
      },
    });
    return res;
  },
};
