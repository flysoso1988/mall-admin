module.exports = {
  /**
   * 查询用户列表(用于后端用户选择器的搜索数据)
   * @url admin/select/kh/user 前端调用的url参数地址
   * data 请求参数 说明
   * @param {String} searchvalue 搜索内容
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid } = data;
    let res = { code: 0, msg: "" };
    // 业务逻辑开始-----------------------------------------------------------
    // 可写与数据库的交互逻辑等等
    res = await vk.baseDao.selects({
      dbName: "vk-mall-category",
      whereJson: {
        parent_id: _.or(_.eq(""), _.eq(null)),
        status: 1,
      },
      sortArr: [{ name: "sort", type: "desc" }],
      treeProps: {
        id: "_id", // 唯一标识字段，默认为 _id
        parent_id: "parent_id", // 父级标识字段，默认为 parent_id
        children: "children", // 自定义返回的下级字段名，默认为 children
        level: 3, // 每一级最大返回的数据。
        sortArr: [{ name: "sort", type: "desc" }],
        whereJson: {
          status: 1,
        },
      },
    });

    // let list = [];
    // for (let i in selectRes.rows) {
    //   let item = selectRes.rows[i];
    //   let value = item._id;
    //   let label = item.name;
    //   list.push({
    //     value: value,
    //     label: label,
    //   });
    // }
    // res.list = list;
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
