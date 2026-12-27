// 이 파일의 글만 고치면 3D 화면의 문구가 바뀝니다. 방문 페이지의 글 안내(steps.json)도 같은 내용으로 고쳐 주세요.
window.BWAY_TEXT = {
  place: {
    name: { ko: '베다니 한인연합감리교회', en: 'Bethany Korean UMC' },
    address: '8971 Chapel Ave, Ellicott City, MD 21043',
    phone: '(410) 979-0691',
    lat: 39.30174, lng: -76.82265
  },
  steps: [
    { id: 'overview', title: { ko: 'US 29 길 끝에서, 우회전 세 번', en: 'At the end of US 29, three right turns.' },
      text: { ko: '어디에서 오시든 마지막 길은 같습니다. US 29 북쪽 끝에서 로저스 애비뉴, 채플 애비뉴, 교회 진입로 순서로 우회전하세요. 출발지를 고르면 길을 그려 드립니다.', en: 'Wherever you start, the last mile is the same: right on Rogers Ave, right on Chapel Ave, then right into our driveway. Pick a starting point to see your route.' },
      dist: { ko: '', en: '' }, lat: 39.30174, lng: -76.82265 },
    { id: 'us29', title: { ko: 'US 29 끝, 신호등에서 우회전', en: 'Turn right at the light where US 29 ends' },
      text: { ko: 'US 29 북쪽(North) 방향으로 끝까지 올라오시면 로저스 애비뉴(Rogers Ave)와 만나는 신호등이 나옵니다. 오른쪽 차로로 우회전하세요. 첫 번째 우회전입니다.', en: 'Stay on US 29 North until it ends at the traffic light at Rogers Ave. Keep to the right lane and turn right. That is turn number one.' },
      dist: { ko: '교회까지 약 0.3마일', en: 'About 0.3 mile to go' } },
    { id: 'rogers', title: { ko: '로저스 애비뉴에서 첫 번째 오른쪽 길', en: 'Take the first right off Rogers Ave' },
      text: { ko: '로저스 애비뉴를 약 0.2마일(300m) 가시면 오른쪽 첫 길이 채플 애비뉴(Chapel Ave)입니다. 금방 나오니 속도를 줄여 주세요. 두 번째 우회전입니다.', en: 'Follow Rogers Ave for about 0.2 mile. Chapel Ave is the first road on your right, and it comes up fast. That is turn number two.' },
      dist: { ko: '로저스 애비뉴로 약 0.2마일(300m)', en: 'About 0.2 mile on Rogers Ave' } },
    { id: 'chapel', title: { ko: '올드 프레더릭 로드를 지나 바로 오른쪽', en: 'Cross Old Frederick Rd, then turn right' },
      text: { ko: '채플 애비뉴에서 올드 프레더릭 로드(Old Frederick Rd)를 건너면 바로 오른쪽이 교회 진입로입니다. 세 번째, 마지막 우회전입니다.', en: 'On Chapel Ave, go straight across Old Frederick Rd. Our driveway is the very next right. That is turn number three, and your last.' },
      dist: { ko: '채플 애비뉴로 약 100m', en: 'About 100 yards on Chapel Ave' } },
    { id: 'parking', title: { ko: '교회 바로 앞 주차장', en: 'Park right in front of the church' },
      text: { ko: '진입로 오른쪽이 주차장입니다. 장애인 주차 두 칸은 현관으로 이어지는 보행로 바로 앞에 있습니다.', en: 'The parking lot is on the right side of the driveway. Two accessible spaces are directly across from the walkway to the front door.' },
      dist: { ko: '주차장에서 현관까지 약 30m', en: 'About 100 feet from the lot to the door' } },
    { id: 'door', title: { ko: '첨탑 옆 흰 박공 아래가 현관', en: 'The front door is under the white gable' },
      text: { ko: '보행로를 따라 걸어오시면 녹색 첨탑 옆 흰 박공 아래가 현관입니다. 왼쪽으로 한반도 모양의 정원이 보입니다.', en: 'Follow the walkway to the white gable beside the green steeple. The garden on your left is shaped like the Korean Peninsula.' },
      dist: { ko: '', en: '' } },
    { id: 'inside', title: { ko: '예배당에서 뵙겠습니다', en: 'We will see you inside' },
      text: { ko: '대예배실 이름은 웨슬리 채플(Wesley Chapel)입니다.', en: 'Our main sanctuary is called Wesley Chapel.' },
      more: { ko: '오시기 전에 360° 예배 영상으로 예배당을 먼저 둘러보세요.', en: 'Take a look around in our 360° worship video before you visit.' },
      dist: { ko: '', en: '' } }
  ],
  origins: [
    { id: 'baltimore', name: { ko: '볼티모어', en: 'Baltimore' }, via: { ko: 'I-70 West를 타고 87B 출구에서 US 29 North', en: 'I-70 West to Exit 87B, US 29 North' } },
    { id: 'washington', name: { ko: '워싱턴 DC', en: 'Washington, DC' }, via: { ko: 'US 29 North로 끝까지', en: 'US 29 North all the way to its end' } },
    { id: 'columbia', name: { ko: '컬럼비아', en: 'Columbia' }, via: { ko: 'US 29 North로 끝까지', en: 'US 29 North all the way to its end' } },
    { id: 'bwi', name: { ko: 'BWI 공항', en: 'BWI Airport' }, via: { ko: 'I-695에서 I-70 West, 87B 출구에서 US 29 North', en: 'I-695 to I-70 West, then Exit 87B, US 29 North' } },
    { id: 'frederick', name: { ko: '프레더릭', en: 'Frederick' }, via: { ko: 'I-70 East를 타고 87B 출구에서 US 29 North', en: 'I-70 East to Exit 87B, US 29 North' } }
  ],
  ui: {
    region: { ko: '3D 오시는 길', en: '3D directions' }, open: { ko: '3D로 보기', en: 'View in 3D' }, size: { ko: '데이터 약 {n}MB', en: 'About {n} MB of data' }, loading: { ko: '지도를 불러오고 있습니다', en: 'Loading the map' },
    from: { ko: '어디에서 출발하시나요?', en: 'Where are you coming from?' }, clear: { ko: '교회 주변 보기', en: 'Back to the church' }, trip: { ko: '{o}에서 약 {t}분, {d}마일', en: 'About {t} min, {d} miles from {o}' }, traffic: { ko: '교통 상황에 따라 달라집니다.', en: 'Times vary with traffic.' },
    play: { ko: '길 따라가기', en: 'Drive it' }, stop: { ko: '멈추기', en: 'Stop' }, prev: { ko: '이전', en: 'Back' }, next: { ko: '다음', en: 'Next' }, again: { ko: '처음으로', en: 'Start over' }, toward: { ko: '{o} 방면', en: 'From {o}' }, step: { ko: '{i}단계, 모두 {n}단계', en: 'Step {i} of {n}' },
    day: { ko: '낮으로 보기', en: 'Show daytime' }, dusk: { ko: '새벽과 저녁으로 보기', en: 'Show early morning and evening' }, zin: { ko: '확대', en: 'Zoom in' }, zout: { ko: '축소', en: 'Zoom out' }, reset: { ko: '처음 시점으로', en: 'Reset view' }, full: { ko: '전체 화면', en: 'Full screen' },
    maps: { ko: '지도 앱에서 길 찾기', en: 'Open in a map app' }, copy: { ko: '주소 복사', en: 'Copy address' }, copied: { ko: '주소를 복사했습니다', en: 'Address copied' }, call: { ko: '전화', en: 'Call' }, inside: { ko: '360° 예배당 영상 보기', en: 'Watch in 360°' }, real: { ko: '실제 모습 보기(드론 3D)', en: 'See it for real (drone 3D)' }, realfail: { ko: '드론 3D를 불러오지 못했습니다', en: 'The drone view could not be loaded' },
    hint: { ko: 'Ctrl 또는 ⌘ 키를 누르고 스크롤하면 확대됩니다', en: 'Hold Ctrl or ⌘ and scroll to zoom' }, drag: { ko: '끌어서 둘러보세요', en: 'Drag to look around' }, nogl: { ko: '이 기기에서는 3D를 열 수 없어 사진과 글로 안내합니다.', en: 'This device cannot show the 3D view, so here are the steps with pictures.' }, credit: { ko: '지도 자료: MD iMAP, USGS, © OpenStreetMap contributors', en: 'Map data: MD iMAP, USGS, © OpenStreetMap contributors' }
  },
  labels: {
    church: { ko: '베다니 한인연합감리교회', en: 'Bethany Korean UMC' }, lot: { ko: '주차장', en: 'Parking' }, acc: { ko: '장애인 주차', en: 'Accessible parking' }, door: { ko: '현관', en: 'Main entrance' }, garden: { ko: '한반도 정원', en: 'Korean Peninsula garden' }, drive: { ko: '교회 진입로', en: 'Church driveway' }, light: { ko: '신호등', en: 'Traffic light' }, turn: { ko: '우회전', en: 'Right turn' }
  }
};
