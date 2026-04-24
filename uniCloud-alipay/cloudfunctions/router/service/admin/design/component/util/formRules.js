'use strict';
/**
 * 表单验证
 */
class Util {
  constructor() {}
  /**
   * 添加
   */
  async add(event) {
    let { data = {}, userInfo, util } = event;
    let { vk } = util;
    let res = { code: 0, msg: '' };
    // 验证规则开始 -----------------------------------------------------------
    let rules = {
      key: [
        { required: true, message: '组件标识不能为空', trigger: 'blur' },
        { validator: vk.pubfn.validator('english'), message: '组件标识只能输入英文', trigger: 'blur' },
      ],
      name: [
        { required: true, message: '组件名称不能为空', trigger: 'blur' },
        { validator: vk.pubfn.validator('chinese'), message: '组件名称只能输入中文', trigger: 'blur' },
      ],
      category: [{ required: true, message: '组件分类不能为空', trigger: 'blur' }],
      schema: [{ required: true, message: '组件模板不能为空', trigger: 'blur' }],
    };
    // 验证规则结束 -----------------------------------------------------------

    // 开始进行验证
    res = vk.pubfn.formValidate({
      data: data,
      rules: rules,
    });
    // 返回验证结果
    return res;
  }
  /**
   * 修改
   */
  async update(event) {
    let { data = {}, userInfo, util } = event;
    let { vk } = util;
    let res = { code: 0, msg: '' };

    // 验证规则开始 -----------------------------------------------------------
    let rules = {
      _id: [{ required: true, message: '组件ID不能为空', trigger: 'blur' }],
      key: [
        { required: true, message: '组件标识不能为空', trigger: 'blur' },
        { validator: vk.pubfn.validator('english'), message: '组件标识只能输入英文', trigger: 'blur' },
      ],
      name: [
        { required: true, message: '组件名称不能为空', trigger: 'blur' },
        { validator: vk.pubfn.validator('chinese'), message: '组件名称只能输入中文', trigger: 'blur' },
      ],
      category: [{ required: true, message: '组件分类不能为空', trigger: 'change' }],
      schema: [{ required: true, message: 'Schema不能为空', trigger: 'blur' }],
    };
    // 验证规则结束 -----------------------------------------------------------

    // 开始进行验证
    res = vk.pubfn.formValidate({
      data: data,
      rules: rules,
    });
    // 返回验证结果
    return res;
  }
}
module.exports = new Util();
