import type { ResourceLanguage } from './language';

interface GlossaryText {
  /** Heading of the explanation. */
  term: string;
  /** Every spelling to look for in an article, case-sensitive. */
  match: string[];
  text: string;
}

export interface GlossaryEntry extends Record<ResourceLanguage, GlossaryText> {
  /** Lowercase letters, digits and hyphens. */
  id: string;
}

/** Terms explained on click in article bodies. Adding an entry is the whole job:
 *  its first use in every article, old and new, becomes clickable. */
export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'kcci',
    ko: {
      term: 'KCCI',
      match: ['KCCI'],
      text: '한국해양진흥공사가 매주 발표하는 컨테이너 운임지수입니다. 부산항에서 출발하는 주요 항로의 운임 흐름을 보여 줍니다.',
    },
    en: {
      term: 'KCCI',
      match: ['KCCI'],
      text: 'A weekly container freight index from the Korea Ocean Business Corporation. It tracks rates on the main routes from Busan.',
    },
  },
  {
    id: 'scfi',
    ko: {
      term: 'SCFI',
      match: ['SCFI'],
      text: '상하이해운거래소가 매주 발표하는 컨테이너 운임지수입니다. 상하이항에서 출발하는 주요 항로의 현물운임을 바탕으로 합니다.',
    },
    en: {
      term: 'SCFI',
      match: ['SCFI'],
      text: 'A weekly container freight index from the Shanghai Shipping Exchange. It is based on spot rates on the main routes from Shanghai.',
    },
  },
  {
    id: 'wci',
    ko: {
      term: 'Drewry WCI',
      match: ['Drewry WCI', 'WCI'],
      text: '해운 조사기관 드류리(Drewry)가 매주 발표하는 세계 컨테이너 운임지수입니다. 주요 동서항로 8개의 40피트 컨테이너당 현물운임을 종합합니다.',
    },
    en: {
      term: 'Drewry WCI',
      match: ['Drewry WCI', 'WCI'],
      text: 'The World Container Index, published weekly by the research firm Drewry. It combines spot rates per 40ft container on eight major East–West routes.',
    },
  },
  {
    id: 'teu',
    ko: {
      term: 'TEU',
      match: ['TEU'],
      text: '20피트 컨테이너 1개를 기준으로 한 물량 단위입니다. 40피트 컨테이너 1개는 2TEU입니다.',
    },
    en: {
      term: 'TEU',
      match: ['TEU', 'TEUs'],
      text: 'Twenty-foot equivalent unit: a measure of volume based on one 20ft container. One 40ft container is 2 TEU.',
    },
  },
  {
    id: '40hq',
    ko: {
      term: '40HQ',
      match: ['40HQ'],
      text: '일반 40피트 컨테이너보다 높이가 약 30cm 높은 컨테이너입니다(하이큐브). 부피가 큰 화물에 많이 씁니다.',
    },
    en: {
      term: '40HQ',
      match: ['40HQ'],
      text: 'A 40ft high cube container, about 30 cm taller than a standard 40ft container. It is often used for bulky cargo.',
    },
  },
  {
    id: 'lcl',
    ko: {
      term: 'LCL',
      match: ['LCL'],
      text: '컨테이너 1개를 채우지 못하는 소량 화물을 여러 화주의 화물과 함께 싣는 방식입니다. 컨테이너 1개를 단독으로 쓰면 FCL이라고 합니다.',
    },
    en: {
      term: 'LCL',
      match: ['LCL'],
      text: 'Less than container load: small shipments from several shippers share one container. Using a whole container is called FCL.',
    },
  },
  {
    id: 'wm',
    ko: {
      term: 'W/M',
      match: ['W/M'],
      text: '중량(톤)과 부피(CBM, 세제곱미터) 중 더 큰 숫자를 기준으로 요금을 매기는 방식입니다. 예를 들어 1톤, 3CBM 화물은 3으로 계산합니다.',
    },
    en: {
      term: 'W/M',
      match: ['W/M'],
      text: 'Weight or measurement: the charge is based on tonnes or cubic metres (CBM), whichever number is higher. Cargo of 1 tonne and 3 CBM is charged as 3.',
    },
  },
  {
    id: 'spot-rate',
    ko: {
      term: '현물운임',
      match: ['현물운임'],
      text: '장기 계약이 아니라 예약 시점의 시장 가격으로 정해지는 운임입니다. 수요와 공급에 따라 자주 바뀝니다.',
    },
    en: {
      term: 'Spot rate',
      match: ['spot rate', 'spot rates', 'Spot rate', 'Spot rates'],
      text: 'A rate set by the market at the time of booking, not by a long-term contract. It changes often with supply and demand.',
    },
  },
  {
    id: 'peak-season-surcharge',
    ko: {
      term: '성수기할증료',
      match: ['성수기할증료', '성수기 할증료'],
      text: '물량이 몰리는 시기에 선사가 기본 운임에 더해 받는 요금입니다. 영문 약자로 PSS라고 합니다.',
    },
    en: {
      term: 'Peak season surcharge',
      match: ['peak season surcharge', 'peak season surcharges', 'Peak season surcharge'],
      text: 'An extra charge that carriers add to the base rate when demand is high. Often shortened to PSS.',
    },
  },
  {
    id: 'fuel-surcharge',
    ko: {
      term: '유류할증료',
      match: ['유류할증료'],
      text: '유가 변동을 반영해 기본 운임에 더하는 요금입니다. 항공 화물은 보통 kg당 금액으로 정합니다.',
    },
    en: {
      term: 'Fuel surcharge',
      match: ['fuel surcharge', 'fuel surcharges', 'Fuel surcharge'],
      text: 'An extra charge that follows fuel prices, added to the base rate. For air cargo it is usually an amount per kg.',
    },
  },
  {
    id: 'safe-consignment-rate',
    ko: {
      term: '안전위탁운임',
      match: ['안전위탁운임'],
      text: '안전운임제에 따라 운송사가 화물차주에게 지급해야 하는 최소 운임입니다. 수출입 컨테이너와 시멘트 운송에 적용됩니다.',
    },
    en: {
      term: 'Safe consignment rate',
      match: ['safe consignment rate', 'safe consignment rates'],
      text: "The minimum that a trucking company must pay the truck owner under Korea's safe rates system. It covers import and export containers and cement.",
    },
  },
  {
    id: 'safe-transport-rate',
    ko: {
      term: '안전운송운임',
      match: ['안전운송운임'],
      text: '안전운임제에 따라 화주가 운송사에 지급해야 하는 최소 운임입니다. 수출입 컨테이너와 시멘트 운송에 적용됩니다.',
    },
    en: {
      term: 'Safe transport rate',
      match: ['safe transport rate', 'safe transport rates'],
      text: "The minimum that a shipper must pay the trucking company under Korea's safe rates system. It covers import and export containers and cement.",
    },
  },
  {
    id: 'space',
    ko: {
      term: '선복',
      match: ['선복'],
      text: '선박이나 항공기에 화물을 실을 수 있는 공간입니다. 선복이 부족하면 예약이 어려워지고 운임이 오르기 쉽습니다.',
    },
    en: {
      term: 'Space',
      // "space" alone is too common a word.
      match: ['space options', 'confirmed space', 'supply of space', 'vessel space'],
      text: 'Room for cargo on a ship or aircraft. When space is short, booking gets harder and rates tend to rise.',
    },
  },
  {
    id: 'blank-sailing',
    ko: {
      term: '결항',
      match: ['결항'],
      text: '선사가 예정된 운항을 취소하거나 일부 항만을 건너뛰는 것입니다. 영어로 블랭크 세일링(blank sailing)이라고 합니다.',
    },
    en: {
      term: 'Blank sailing',
      match: ['Blank sailings', 'Blank sailing', 'blank sailings', 'blank sailing'],
      text: 'A scheduled sailing that the carrier cancels, or a port that it skips.',
    },
  },
  {
    id: 'sailing',
    ko: {
      term: '항차',
      match: ['항차'],
      text: '선박이 정해진 항로를 한 번 운항하는 것을 세는 단위입니다. 주 1항차는 일주일에 한 번 출항한다는 뜻입니다.',
    },
    en: {
      term: 'Sailing',
      match: ['sailings', 'sailing'],
      text: 'One scheduled departure of a ship on its route. One sailing a week means one departure a week.',
    },
  },
  {
    id: 'spot-booking',
    ko: {
      term: 'SPOT 부킹',
      match: ['SPOT 부킹'],
      text: '머스크의 온라인 예약 상품(Maersk Spot)입니다. 예약이 확정될 때 운임이 고정되고 선적이 보장되며, 늦게 취소하면 수수료가 있습니다.',
    },
    en: {
      term: 'SPOT booking',
      match: ['SPOT bookings', 'SPOT booking'],
      text: 'An online booking product of Maersk (Maersk Spot). The price is fixed and loading is guaranteed once the booking is confirmed; late cancellation costs a fee.',
    },
  },
  {
    id: 'fak-rate',
    ko: {
      term: 'FAK 운임',
      match: ['FAK 운임'],
      text: '품목 구분 없이 컨테이너 단위로 적용하는 선사의 기본 운임. 할증료·부대비용은 별도인 경우가 많습니다.',
    },
    en: {
      term: 'FAK rate',
      match: ['FAK rates', 'FAK rate'],
      text: "A carrier's base per-container rate regardless of commodity; surcharges and local charges are often extra.",
    },
  },
  {
    id: 'transshipment',
    ko: {
      term: '환적',
      match: ['환적'],
      text: '화물을 한 선박에서 다른 선박으로 옮겨 싣는 것. 부산항 물동량의 약 60%가 환적입니다.',
    },
    en: {
      term: 'Transshipment',
      match: ['transshipment', 'Transshipment'],
      text: "Transferring cargo from one vessel to another; about 60% of Busan's volume.",
    },
  },
  {
    id: 'belly-cargo',
    ko: {
      term: '벨리 화물',
      match: ['벨리 화물', '벨리'],
      text: '여객기 하부 화물칸에 싣는 화물. 통합 대한항공의 화물 확대는 벨리 활용이 핵심입니다.',
    },
    en: {
      term: 'Belly cargo',
      match: ['belly cargo', 'Belly cargo'],
      text: "Cargo carried in a passenger aircraft's lower hold.",
    },
  },
  {
    id: 'aoc',
    ko: {
      term: '운항증명(AOC)',
      match: ['운항증명'],
      text: '항공사가 안전하게 운항할 인원·장비·시설을 갖췄음을 정부가 확인하는 증명.',
    },
    en: {
      term: 'AOC',
      match: ['Air Operator Certificate', 'AOC'],
      text: 'Government certificate confirming an airline has the people, equipment and facilities to operate safely.',
    },
  },
  {
    id: 'importer-of-record',
    ko: {
      term: '수입자 기록(IOR)',
      match: ['수입자 기록'],
      text: '미국 세관에 수입자로 등록돼 통관 책임을 지는 주체. 2027년 1월 5일부터 요건이 강화됩니다.',
    },
    en: {
      term: 'Importer of record (IOR)',
      match: ['importer of record', 'Importer of record'],
      text: 'The party registered with US Customs as responsible for an import entry; requirements tighten 5 Jan 2027.',
    },
  },
  {
    id: 'acmi',
    ko: {
      term: 'ACMI',
      match: ['ACMI'],
      text: '항공기·승무원·정비·보험을 묶어 빌리는 방식.',
    },
    en: {
      term: 'ACMI',
      match: ['ACMI'],
      text: 'Leasing an aircraft with crew, maintenance and insurance included.',
    },
  },
];
