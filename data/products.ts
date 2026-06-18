export type ProductCategory = {
  id: string;
  nameZh: string;
  nameEn: string;
  description: string;
  useCase: string;
  keyParameters: string[];
  selectionLogic: string[];
  commonQuestions: string[];
  maintenanceNotes: string[];
  salesRecommendationLogic: string[];
};

export const productCategories: ProductCategory[] = [
  {
    id: "crusher",
    nameZh: "塑料破碎机",
    nameEn: "Plastic Crusher",
    description: "用于将注塑水口料、边角料、废旧塑料件和回收料破碎成可再利用颗粒。",
    useCase: "适合注塑厂、吹塑厂、回收造粒线和需要现场回收废料的生产车间。",
    keyParameters: ["刀箱尺寸", "电机功率", "筛网孔径", "破碎能力 kg/h", "刀具材质", "噪音与粉尘控制"],
    selectionLogic: [
      "软料、薄膜和硬料需要不同刀型与转速。",
      "大块水口料或厚壁件优先选择更大刀箱和更高功率。",
      "目标颗粒大小主要由筛网孔径决定。",
      "若靠近生产线使用，应关注低噪音、易清洁和安全联锁。"
    ],
    commonQuestions: [
      "哪种破碎机适合ABS/PP/PE废料？",
      "破碎机产能怎么计算？",
      "筛网孔径如何选择？",
      "刀片多久需要更换或研磨？"
    ],
    maintenanceNotes: [
      "定期检查刀片锋利度和固定螺栓。",
      "避免金属件进入刀箱。",
      "清理筛网堵塞，保持电机散热。",
      "换料时清洁刀箱，避免颜色污染。"
    ],
    salesRecommendationLogic: [
      "先确认材料类型、最大料块尺寸和小时处理量。",
      "如果客户只处理注塑水口料，可推荐中小型静音破碎机。",
      "如果是回收站或集中处理，推荐重型破碎机并配置输送与除尘。"
    ]
  },
  {
    id: "mixer",
    nameZh: "塑料混料机",
    nameEn: "Plastic Mixer",
    description: "用于塑料原料、色母、填充母粒和回收料的均匀混合。",
    useCase: "适合注塑、挤出、吹膜、造粒前的配料和颜色混合。",
    keyParameters: ["料桶容量", "混合时间", "电机功率", "混合方式", "是否带加热干燥", "出料方式"],
    selectionLogic: [
      "小批量频繁换色适合立式混料机。",
      "大批量连续生产适合卧式混料机。",
      "对含水率敏感的材料可考虑带干燥功能。"
    ],
    commonQuestions: ["立式和卧式混料机有什么区别？", "混色不均匀怎么办？", "是否可以混回收料？"],
    maintenanceNotes: ["保持桶内清洁。", "检查搅拌叶片磨损。", "定期检查皮带、轴承和电机温升。"],
    salesRecommendationLogic: [
      "先问单批混合重量、材料形态和是否频繁换色。",
      "如果客户追求均匀度和批量稳定，建议卧式机型。",
      "如空间有限且预算敏感，可推荐立式混料机。"
    ]
  },
  {
    id: "cooling-tower",
    nameZh: "冷却塔",
    nameEn: "Cooling Tower",
    description: "用于塑料机械循环冷却水降温，帮助注塑机、挤出机、模具和液压系统稳定运行。",
    useCase: "适合注塑车间、挤出线、吹塑线和集中冷却系统。",
    keyParameters: ["冷却水量", "进出水温差", "湿球温度", "风机功率", "循环泵配置", "塔体材质"],
    selectionLogic: [
      "根据设备总发热量和目标水温选择冷却吨位。",
      "高温地区需要留足余量。",
      "水质较差时建议关注填料、喷淋和维护便利性。"
    ],
    commonQuestions: ["冷却塔吨位怎么选？", "开放式和闭式冷却有什么区别？", "水温降不下来怎么办？"],
    maintenanceNotes: ["定期清洗填料和水盘。", "检查风机、皮带和喷淋系统。", "做好水处理，减少水垢和藻类。"],
    salesRecommendationLogic: [
      "先确认注塑机吨位、数量、进出水温和当地气候。",
      "如客户只给设备数量，应要求补充设备功率或冷却水需求。",
      "对稳定性要求高的产线，可建议工程师核算冷却系统。"
    ]
  },
  {
    id: "loader",
    nameZh: "真空吸料机",
    nameEn: "Vacuum Material Loader",
    description: "通过真空吸料将塑料颗粒从储料桶或干燥机输送到成型设备料斗。",
    useCase: "适合注塑机、挤出机、干燥机和集中供料系统。",
    keyParameters: ["输送距离", "输送高度", "输送能力 kg/h", "电机类型", "过滤器规格", "料斗容量"],
    selectionLogic: [
      "短距离单机上料可选标准真空吸料机。",
      "长距离或多机供料需要集中供料方案。",
      "粉尘较多的回收料需关注过滤和清洁。"
    ],
    commonQuestions: ["吸不上料是什么原因？", "一台吸料机能供几台机器？", "输送距离最长多少？"],
    maintenanceNotes: ["定期清理过滤器。", "检查吸料管密封和弯头磨损。", "避免过长或过多弯头造成吸力不足。"],
    salesRecommendationLogic: [
      "先问输送距离、高度、材料颗粒形态和设备数量。",
      "单台设备优先推荐独立式吸料机。",
      "多台设备或自动化升级建议集中供料。"
    ]
  },
  {
    id: "production-line",
    nameZh: "塑料生产线解决方案",
    nameEn: "Plastic Production Line Solution",
    description: "将破碎、混料、干燥、上料、冷却和成型设备辅助系统组合成完整工艺方案。",
    useCase: "适合新建工厂、扩产项目、自动化改造和回收再利用产线。",
    keyParameters: ["主机类型", "目标产能", "材料体系", "厂房布局", "自动化程度", "预算范围"],
    selectionLogic: [
      "先确定主生产工艺和瓶颈环节。",
      "根据产能匹配破碎、混料、上料和冷却系统。",
      "如果客户缺少参数，应先安排工程师做方案核算。"
    ],
    commonQuestions: ["能否提供整线方案？", "需要哪些辅助设备？", "方案报价需要哪些资料？"],
    maintenanceNotes: ["建立设备点检表。", "关键设备保留易损件。", "定期检查管路、电控和安全保护。"],
    salesRecommendationLogic: [
      "适合需求复杂或设备数量多的客户。",
      "报价前必须收集材料、产能、现场布局和目标自动化程度。",
      "建议以方案沟通和工程师跟进作为下一步。"
    ]
  }
];

export function productKnowledgeText() {
  return productCategories
    .map((product) => {
      return [
        `${product.nameZh} / ${product.nameEn}`,
        `产品描述：${product.description}`,
        `典型用途：${product.useCase}`,
        `关键参数：${product.keyParameters.join("；")}`,
        `选型逻辑：${product.selectionLogic.join("；")}`,
        `常见问题：${product.commonQuestions.join("；")}`,
        `维护要点：${product.maintenanceNotes.join("；")}`,
        `销售推荐逻辑：${product.salesRecommendationLogic.join("；")}`
      ].join("\n");
    })
    .join("\n\n");
}
