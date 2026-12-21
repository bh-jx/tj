/* =====================================================================
 * 产品数据清单（只需要改这个文件就能维护图册内容）
 * ---------------------------------------------------------------------
 * 【怎么改标题 / 公司名】：往下看 SITE_CONFIG，引号里的文字直接改。
 *
 * 【怎么加一个新产品】（两步）
 *   1. 把产品图片放进 images 文件夹（建议 jpg / png，文件名用英文或数字，
 *      例如 p12.jpg）；
 *   2. 在下面对应分组的 items 里，复制一整行已有产品，照着改成：
 *        { name: "产品名称", tag: "小标签", image: "images/p12.jpg" },
 *
 * 【怎么加一个新分组】：复制一整个 { ... } 分组块，改 name，并把该组
 *   产品填进 items。id 用英文、不要和别的分组重复即可。
 *
 * 注意：每行结尾的逗号不要漏；引号、大括号保持成对。
 * ===================================================================== */

// ---------- 全站文字配置（标题、简介、页脚） ----------
const SITE_CONFIG = {
  brand: "重庆博厚机械",
  title: "博厚机械通机消声器部分产品展示",
  subtitle: "以下为公司通机消声器及隔热罩部分产品，涵盖汽柴油的发电机组、国二及国四机型配套，可按主机厂需求定制开发。",
  footer: {
    brand: "重庆博厚机械",
    note: "汽消工艺·品质产品·亲民价格·标品量产·新品开发。"
  }
};

// ---------- 产品分组与产品清单 ----------
const PRODUCT_GROUPS = [
  {
    id: "group-gen",
    name: "发电机组",
    items: [
      { name: "3KW半包机组", tag: "半包", image: "images/p01.jpg" },
      { name: "3KW全包",     tag: "全包", image: "images/p02.jpg" },
      { name: "5KW半包",     tag: "半包", image: "images/p03.jpg" },
      { name: "5KW全包",     tag: "全包", image: "images/p04.jpg" },
      { name: "8KW半包",     tag: "半包", image: "images/p05.jpg" },
      { name: "8KW全包",     tag: "全包", image: "images/p06.jpg" }
    ]
  },
  {
    id: "group-engine",
    name: "国二机型",
    items: [
      { name: "173",  tag: "国二", image: "images/p07.jpg" },
      { name: "173F", tag: "国二", image: "images/p08.jpg" },
      { name: "186",  tag: "国二", image: "images/p09.jpg" }
    ]
  },
  {
    id: "group-gs4",
    name: "国四机型",
    items: [
      { name: "国四173", tag: "国四", image: "images/p10.jpg" },
      { name: "国四178", tag: "国四", image: "images/p11.jpg" }
    ]
  }
];
