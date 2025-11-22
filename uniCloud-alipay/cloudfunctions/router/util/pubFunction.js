/**
 * 自定义公共函数包
 * 这里可以写你自己的公共函数
 */
let pubFun = {};
/**
 * 公共函数写法示例
 * 调用示例：
 * pubFun.test();
 * 或
 * vk.myfn.test();
 */
pubFun.test = function (path) {
  // 可通过 uniCloud.vk 来获取vk实例
  let vk = uniCloud.vk;
  let timeStr = vk.pubfn.timeFormat(new Date(), "yyyy-MM-dd hh:mm:ss");
  // 逻辑
  // ...
  // 逻辑
  return {
    timeStr,
    msg: "这是公共函数test的返回",
  };
};

/*
 * 功能：将树形结构转换为带层级符号的显示格式
 * @param {Array} treeData - 树形数据
 * @param {String} prefix - 前缀符号
 * @param {Boolean} isLast - 是否为最后一个节点
 * @param {String} parentPrefix - 父级前缀
 * @returns {Array} 转换后的数据
 */
pubFun.tree2list = function (treeData, parentPrefix = "", isRoot = true) {
  if (!Array.isArray(treeData) || treeData.length === 0) {
    return [];
  }

  const result = [];

  for (let i = 0; i < treeData.length; i++) {
    const item = treeData[i];
    if (!item) continue;

    const isLastItem = i === treeData.length - 1;
    const prefixSymbol = isLastItem ? "└── " : "├── ";
    const currentPrefix = isRoot ? prefixSymbol : parentPrefix + prefixSymbol;

    const newItem = {
      ...item,
      name: currentPrefix + (item.name || ""),
      original_name: item.name,
      value: item._id || item.value || "",
      label: currentPrefix + (item.name || ""),
    };

    if (item.children && Array.isArray(item.children) && item.children.length > 0) {
      const childPrefix = parentPrefix + (isLastItem ? "    " : "│   ");
      newItem.children = convertTreeToHierarchy(item.children, childPrefix, false);
    } else {
      delete newItem.children;
    }

    result.push(newItem);
  }

  return result;
};

pubFun.arr2list = function(flatArray) {
  // 参数验证
  if (!Array.isArray(flatArray)) {
    throw new Error('参数必须是数组');
  }

  // 构建ID到节点的映射，方便快速查找
  const idMap = new Map();
  flatArray.forEach(item => {
    idMap.set(item._id, { ...item });
  });

  // 递归构建树形结构
  const buildTree = (parentId = null) => {
    return flatArray
      .filter(item => {
        // 处理根节点（parent_id为null、undefined或空字符串）
        if (parentId === null) {
          return item.parent_id === null || 
                 item.parent_id === undefined || 
                 item.parent_id === "";
        }
        // 处理子节点
        return item.parent_id === parentId;
      })
      .sort((a, b) => (a.sort || 0) - (b.sort || 0)) // 按sort字段排序
      .map(item => ({
        ...item,
        children: buildTree(item._id)
      }));
  };

  // 将树形结构转换为带层级符号的扁平数组
  const convertTreeToList = (treeNodes, prefix = "", level = 0) => {
    const result = [];
    
    treeNodes.forEach((node, index) => {
      const isLast = index === treeNodes.length - 1;
      
      // 生成层级前缀
      let currentPrefix = "";
      if (level === 0) {
        currentPrefix = isLast ? "└── " : "├── ";
      } else {
        currentPrefix = prefix + (isLast ? "└── " : "├── ");
      }
      
      // 添加当前节点到结果数组
      result.push({
        value: node._id,
        label: currentPrefix + node.name
      });
      
      // 递归处理子节点
      if (node.children && node.children.length > 0) {
        const childPrefix = level === 0 
          ? (isLast ? "    " : "│   ")
          : prefix + (isLast ? "    " : "│   ");
        
        result.push(...convertTreeToList(node.children, childPrefix, level + 1));
      }
    });
    
    return result;
  };

  // 构建树形结构并转换为列表
  const tree = buildTree();
  return convertTreeToList(tree);


}
module.exports = pubFun;
