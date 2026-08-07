import { defineComponent, h, ref, type PropType } from "vue";
import { Popup } from "vant";
import LucideIcon from "./lucide-icon.vue";

type RegionGroup = {
  letter: string;
  items: Array<{
    name: string;
    cities: Array<{ letter: string; name: string }>;
  }>;
};

type City = RegionGroup["items"][number]["cities"][number];

const districtMap: Record<string, string[]> = {
  北京市: ["东城区", "西城区", "朝阳区", "海淀区", "丰台区", "石景山区", "通州区", "昌平区"],
  上海市: ["黄浦区", "徐汇区", "长宁区", "静安区", "普陀区", "虹口区", "浦东新区", "闵行区"],
  重庆市: ["渝中区", "江北区", "南岸区", "沙坪坝区", "九龙坡区", "渝北区", "巴南区"],
  广州市: ["越秀区", "海珠区", "荔湾区", "天河区", "白云区", "黄埔区", "番禺区", "花都区"],
  深圳市: ["福田区", "罗湖区", "南山区", "盐田区", "宝安区", "龙岗区", "龙华区", "光明区"],
  杭州市: ["上城区", "拱墅区", "西湖区", "滨江区", "萧山区", "余杭区", "临平区"],
  南京市: ["玄武区", "秦淮区", "建邺区", "鼓楼区", "浦口区", "栖霞区", "雨花台区"],
  苏州市: ["姑苏区", "虎丘区", "吴中区", "相城区", "吴江区", "常熟市", "昆山市"],
  成都市: ["锦江区", "青羊区", "金牛区", "武侯区", "成华区", "龙泉驿区", "双流区"],
  武汉市: ["江岸区", "江汉区", "硚口区", "汉阳区", "武昌区", "洪山区", "东西湖区"],
};

const districtsFor = (city: string) =>
  districtMap[city] ?? ["市辖区", "中心城区", "郊区", "其他区县"];

const districtInitials: Record<string, string> = {
  东: "D", 西: "X", 朝: "C", 海: "H", 丰: "F", 石: "S", 通: "T", 昌: "C",
  黄: "H", 徐: "X", 长: "C", 静: "J", 普: "P", 虹: "H", 浦: "P", 闵: "M",
  渝: "Y", 江: "J", 南: "N", 沙: "S", 九: "J", 北: "B", 巴: "B",
  越: "Y", 荔: "L", 天: "T", 白: "B", 番: "P", 花: "H",
  福: "F", 罗: "L", 盐: "Y", 宝: "B", 龙: "L", 光: "G",
  上: "S", 拱: "G", 滨: "B", 萧: "X", 余: "Y", 临: "L",
  玄: "X", 秦: "Q", 建: "J", 鼓: "G", 栖: "Q", 雨: "Y",
  姑: "G", 虎: "H", 吴: "W", 相: "X", 常: "C", 昆: "K",
  锦: "J", 青: "Q", 金: "J", 武: "W", 成: "C", 双: "S",
  汉: "H", 硚: "Q", 洪: "H", 市: "S", 中: "Z", 郊: "J", 其: "Q",
};

const districtInitial = (name: string) => districtInitials[name[0]] ?? "#";
const pinyinCollator = new Intl.Collator("zh-CN-u-co-pinyin");

const regionGroups: RegionGroup[] = [
  {
    letter: "A",
    items: [
      {
        name: "安徽省",
        cities: [
          { letter: "A", name: "安庆市" },
          { letter: "B", name: "蚌埠市" },
          { letter: "C", name: "滁州市" },
          { letter: "H", name: "合肥市" },
          { letter: "H", name: "淮南市" },
          { letter: "W", name: "芜湖市" },
        ],
      },
    ],
  },
  {
    letter: "B",
    items: [
      {
        name: "北京市",
        cities: [{ letter: "B", name: "北京市" }],
      },
    ],
  },
  {
    letter: "C",
    items: [
      {
        name: "重庆市",
        cities: [{ letter: "C", name: "重庆市" }],
      },
    ],
  },
  {
    letter: "F",
    items: [
      {
        name: "福建省",
        cities: [
          { letter: "F", name: "福州市" },
          { letter: "L", name: "龙岩市" },
          { letter: "N", name: "南平市" },
          { letter: "Q", name: "泉州市" },
          { letter: "S", name: "厦门市" },
        ],
      },
    ],
  },
  {
    letter: "G",
    items: [
      {
        name: "甘肃省",
        cities: [
          { letter: "J", name: "嘉峪关市" },
          { letter: "L", name: "兰州市" },
          { letter: "T", name: "天水市" },
        ],
      },
      {
        name: "广东省",
        cities: [
          { letter: "D", name: "东莞市" },
          { letter: "F", name: "佛山市" },
          { letter: "G", name: "广州市" },
          { letter: "S", name: "汕头市" },
          { letter: "S", name: "深圳市" },
          { letter: "Z", name: "珠海市" },
        ],
      },
      {
        name: "广西壮族自治区",
        cities: [
          { letter: "G", name: "桂林市" },
          { letter: "L", name: "柳州市" },
          { letter: "N", name: "南宁市" },
        ],
      },
      {
        name: "贵州省",
        cities: [
          { letter: "A", name: "安顺市" },
          { letter: "B", name: "毕节市" },
          { letter: "G", name: "贵阳市" },
          { letter: "Z", name: "遵义市" },
        ],
      },
    ],
  },
  {
    letter: "H",
    items: [
      {
        name: "海南省",
        cities: [
          { letter: "H", name: "海口市" },
          { letter: "S", name: "三亚市" },
        ],
      },
      {
        name: "河北省",
        cities: [
          { letter: "B", name: "保定市" },
          { letter: "S", name: "石家庄市" },
          { letter: "T", name: "唐山市" },
        ],
      },
      {
        name: "河南省",
        cities: [
          { letter: "L", name: "洛阳市" },
          { letter: "Z", name: "郑州市" },
        ],
      },
      {
        name: "湖北省",
        cities: [
          { letter: "W", name: "武汉市" },
          { letter: "Y", name: "宜昌市" },
        ],
      },
      {
        name: "湖南省",
        cities: [
          { letter: "C", name: "长沙市" },
          { letter: "Z", name: "株洲市" },
        ],
      },
    ],
  },
  {
    letter: "J",
    items: [
      {
        name: "江苏省",
        cities: [
          { letter: "N", name: "南京市" },
          { letter: "S", name: "苏州市" },
          { letter: "W", name: "无锡市" },
        ],
      },
      {
        name: "江西省",
        cities: [
          { letter: "J", name: "九江市" },
          { letter: "N", name: "南昌市" },
        ],
      },
    ],
  },
  {
    letter: "S",
    items: [
      {
        name: "上海市",
        cities: [{ letter: "S", name: "上海市" }],
      },
      {
        name: "山东省",
        cities: [
          { letter: "J", name: "济南市" },
          { letter: "Q", name: "青岛市" },
        ],
      },
      {
        name: "四川省",
        cities: [
          { letter: "C", name: "成都市" },
          { letter: "M", name: "绵阳市" },
        ],
      },
    ],
  },
  {
    letter: "Z",
    items: [
      {
        name: "浙江省",
        cities: [
          { letter: "H", name: "杭州市" },
          { letter: "N", name: "宁波市" },
          { letter: "W", name: "温州市" },
        ],
      },
    ],
  },
];

export const RegionCascade = defineComponent({
  name: "RegionCascade",
  props: {
    show: { type: Boolean, default: false },
    modelValue: { type: String, default: "" },
    onConfirm: {
      type: Function as PropType<(value: string) => void>,
      default: undefined,
    },
  },
  emits: ["update:show"],
  setup(props, { emit }) {
    const selectedProvince = ref<RegionGroup["items"][number] | null>(null);
    const selectedCity = ref<City | null>(null);

    const close = () => {
      emit("update:show", false);
      selectedProvince.value = null;
      selectedCity.value = null;
    };

    const selectDistrict = (district: string) => {
      if (!selectedProvince.value || !selectedCity.value) return;
      props.onConfirm?.(
        `${selectedProvince.value.name} · ${selectedCity.value.name} · ${district}`,
      );
      close();
    };

    const renderProvinceList = () =>
      regionGroups.flatMap((group) =>
        group.items.map((province, index) =>
          h(
            "button",
            {
              class: "region-option",
              key: province.name,
              onClick: () => {
                selectedProvince.value = province;
                selectedCity.value = null;
              },
            },
            [
              h("span", { class: "region-letter" }, index === 0 ? group.letter : ""),
              h("span", { class: "region-name" }, province.name),
            ],
          ),
        ),
      );

    const renderCityList = () => {
      const cities = selectedProvince.value?.cities ?? [];
      let lastLetter = "";
      return cities.map((city) => {
        const showLetter = city.letter !== lastLetter;
        lastLetter = city.letter;
        return h(
          "button",
          {
            class: "region-option",
            key: city.name,
            onClick: () => (selectedCity.value = city),
          },
          [
            h("span", { class: "region-letter" }, showLetter ? city.letter : ""),
            h("span", { class: "region-name" }, city.name),
          ],
        );
      });
    };

    const renderDistrictList = () => {
      const districts = [...districtsFor(selectedCity.value?.name ?? "")].sort(
        (left, right) => {
          const initialComparison = districtInitial(left).localeCompare(
            districtInitial(right),
          );
          return initialComparison || pinyinCollator.compare(left, right);
        },
      );
      let lastLetter = "";

      return districts.map((district) => {
        const letter = districtInitial(district);
        const showLetter = letter !== lastLetter;
        lastLetter = letter;
        return h(
          "button",
          {
            class: "region-option",
            key: district,
            onClick: () => selectDistrict(district),
          },
          [
            h("span", { class: "region-letter" }, showLetter ? letter : ""),
            h("span", { class: "region-name" }, district),
          ],
        );
      });
    };

    return () =>
      h(
        Popup,
        {
          show: props.show,
          position: "bottom",
          round: true,
          class: "region-popup",
          "onUpdate:show": (value: boolean) => {
            if (!value) close();
          },
        },
        () => [
          h("header", { class: "region-header" }, [
            h("strong", "选择所在地区"),
            h(
              "button",
              { class: "region-close", onClick: close, "aria-label": "关闭" },
              [h(LucideIcon, { name: "x", size: 20 })],
            ),
          ]),
          h("div", { class: "region-tabs" }, [
            h(
              "button",
              {
                class: {
                  active: !selectedProvince.value,
                  "has-value": Boolean(selectedProvince.value),
                },
                onClick: () => {
                  selectedProvince.value = null;
                  selectedCity.value = null;
                },
              },
              selectedProvince.value?.name ?? "选择省份/地区",
            ),
            selectedProvince.value
              ? h(
                  "button",
                  {
                    class: {
                      active: !selectedCity.value,
                      "has-value": Boolean(selectedCity.value),
                    },
                    onClick: () => (selectedCity.value = null),
                  },
                  selectedCity.value?.name ?? "选择城市",
                )
              : null,
            selectedCity.value
              ? h("button", { class: "active" }, "选择区县")
              : null,
          ]),
          h(
            "div",
            { class: "region-list" },
            selectedCity.value
              ? renderDistrictList()
              : selectedProvince.value
                ? renderCityList()
                : renderProvinceList(),
          ),
        ],
      );
  },
});
