/**
 * KIDSBOX 설정 & 편성표 데이터 파일
 * C:\prj\키즈박스\mov 폴더의 방송 영상 목록과 사이트 설정을 관리합니다.
 */
window.KIDSBOX_CONFIG = {
  siteTitle: "KIDSBOX",
  siteTagline: "다함께 추억의 친구",
  shareUrl: "https://kidsboxtv.github.io",
  m3uUrl: "https://kidsboxtv.github.io/playlist.m3u",

  support: {
    title: "KIDSBOX 응원하기",
    description: "아이들이 즐겁고 안전하게 볼 수 있는 키즈박스를 함께 만들어가요!",
    buttonText: "💖 응원 / 소통 공간 바로가기",
    buttonUrl: "https://github.com"
  },

  notice: "모든 방송 영상이 순서대로 연속 반복재생됩니다.",

  /**
   * 채널 / 서버 목록
   * type:
   *  - "playlist" : schedule 배열에 등록된 mov/ MP4 편성 영상을 순서대로 반복재생
   *  - "hls"      : .m3u8 실시간 스트리밍 주소
   *  - "mp4"      : 단일 .mp4 동영상 파일 주소 (loop)
   *  - "youtube"  : 유튜브 영상 ID 또는 임베드 URL
   */
  channels: [
    {
      id: "ch1",
      label: "CH 1 · 키즈박스 온에어",
      badge: "연속반복",
      type: "playlist"
    },
    {
      id: "ch2",
      label: "CH 2 · 외부 라이브 (HLS)",
      badge: "HD",
      type: "hls",
      src: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
    },
    {
      id: "ch3",
      label: "CH 3 · 유튜브 키즈",
      badge: "YT",
      type: "youtube",
      src: "aqz-KE-bpKQ"
    }
  ],

  /**
   * KIDSBOX 프로그램 편성표 (C:\prj\키즈박스\mov 동영상 목록)
   * CH 1 재생 시 위에서부터 순서대로 자동 재생되며, 마지막 영상 종료 후 1번으로 돌아가 반복됩니다.
   */
  schedule: [
    {
      id: "prog-01",
      file: "키즈박스 id 2 .mp4",
      src: "mov/키즈박스 id 2 .mp4",
      durationSec: 15,
      title: "키즈박스 채널 ID 2",
      category: "채널 ID",
      emoji: "📺",
      color: "#4CC9F0",
      desc: "키즈박스 방송의 시작을 알리는 메인 스테이션 ID 영상"
    },
    {
      id: "prog-02",
      file: "키즈박스 ALL .mp4",
      src: "mov/키즈박스 ALL .mp4",
      durationSec: 6,
      title: "전체이용가 등급 안내 (ALL)",
      category: "전체관람가",
      emoji: "🟢",
      color: "#06D6A0",
      desc: "모든 연령이 함께 즐겁게 시청할 수 있는 전체이용가 안내"
    },
    {
      id: "prog-03",
      file: "키즈박스 7세 이용가  .mp4",
      src: "mov/키즈박스 7세 이용가  .mp4",
      durationSec: 6,
      title: "7세 이상 이용가 안내",
      category: "연령등급 · 7+",
      emoji: "🟡",
      color: "#FFD166",
      desc: "7세 이상 어린이 시청자를 위한 프로그램 등급 안내"
    },
    {
      id: "prog-04",
      file: "키즈박스 12세  .mp4",
      src: "mov/키즈박스 12세  .mp4",
      durationSec: 6,
      title: "12세 이상 이용가 안내",
      category: "연령등급 · 12+",
      emoji: "🟠",
      color: "#FB8500",
      desc: "12세 이상 시청자를 위한 프로그램 등급 안내"
    },
    {
      id: "prog-05",
      file: "키즈박스 15세 .mp4",
      src: "mov/키즈박스 15세 .mp4",
      durationSec: 6,
      title: "15세 이상 이용가 안내",
      category: "연령등급 · 15+",
      emoji: "🔴",
      color: "#FF6B9D",
      desc: "15세 이상 시청자를 위한 프로그램 등급 안내"
    },
    {
      id: "prog-06",
      file: "키즈박스 NEXT  공홈용.mp4",
      src: "mov/키즈박스 NEXT  공홈용.mp4",
      durationSec: 14,
      title: "키즈박스 NEXT (공홈용)",
      category: "다음 프로그램 예고",
      emoji: "⏭️",
      color: "#3A86FF",
      desc: "공식 홈페이지용 다음 방송 프로그램 예고 브릿지 영상"
    },
    {
      id: "prog-07",
      file: "키즈박스 next  1.mp4",
      src: "mov/키즈박스 next  1.mp4",
      durationSec: 4,
      title: "키즈박스 NEXT 1",
      category: "프로그램 예고",
      emoji: "🎞️",
      color: "#4CC9F0",
      desc: "짧고 경쾌한 다음 방송 예고 범퍼 1"
    },
    {
      id: "prog-08",
      file: "키즈박스 next  3.mp4",
      src: "mov/키즈박스 next  3.mp4",
      durationSec: 12,
      title: "키즈박스 NEXT 3",
      category: "프로그램 예고",
      emoji: "🎬",
      color: "#9B5DE5",
      desc: "이어지는 프로그램을 소개하는 NEXT 예고 영상 3"
    },
    {
      id: "prog-09",
      file: "키즈박스 시간타임.mp4",
      src: "mov/키즈박스 시간타임.mp4",
      durationSec: 1,
      title: "키즈박스 시간타임",
      category: "타임 시그널",
      emoji: "⏰",
      color: "#FFB703",
      desc: "현재 방송 시간대를 알려주는 키즈박스 타임 시그널"
    },
    {
      id: "prog-10",
      file: "키즈박스 애니매티팅.mp4",
      src: "mov/키즈박스 애니매티팅.mp4",
      durationSec: 6,
      title: "키즈박스 애니매티팅",
      category: "애니메이션",
      emoji: "🎨",
      color: "#FF6B9D",
      desc: "키즈박스 마스코트가 등장하는 애니메이션 클립"
    },
    {
      id: "prog-11",
      file: "키즈박스 워커마크.mp4",
      src: "mov/키즈박스 워커마크.mp4",
      durationSec: 6,
      title: "키즈박스 워터마크 스페셜",
      category: "브랜드 모션",
      emoji: "✨",
      color: "#06D6A0",
      desc: "키즈박스 워터마크 로고가 돋보이는 브랜드 모션 영상"
    },
    {
      id: "prog-12",
      file: "키즈박스 워터마크 애니매티팅3.mp4",
      src: "mov/키즈박스 워터마크 애니매티팅3.mp4",
      durationSec: 8,
      title: "키즈박스 워터마크 애니매티팅 3",
      category: "브랜드 애니메이션",
      emoji: "🌟",
      color: "#FFD166",
      desc: "워터마크 애니메이션 모션 그래픽 버전 3"
    },
    {
      id: "prog-13",
      file: "키즙ㄳ id .mp4",
      src: "mov/키즙ㄳ id .mp4",
      durationSec: 10,
      title: "키즈박스 스페셜 ID",
      category: "채널 ID",
      emoji: "📡",
      color: "#4CC9F0",
      desc: "키즈박스 채널 아이덴티티를 담은 스페셜 ID 영상"
    },
    {
      id: "prog-14",
      file: "1028 (2).mp4",
      src: "mov/1028 (2).mp4",
      durationSec: 6,
      title: "키즈박스 스페셜 클립 (1028)",
      category: "특집 영상",
      emoji: "🎁",
      color: "#9B5DE5",
      desc: "키즈박스 편성에 포함된 스페셜 방송 클립"
    },
    {
      id: "prog-15",
      file: "알라 키즈박스.mp4",
      src: "mov/알라 키즈박스.mp4",
      durationSec: 3372,
      title: "알라 키즈박스",
      category: "특집 애니메이션",
      emoji: "🧞",
      color: "#4CC9F0",
      desc: "키즈박스와 함께하는 알라 특집 장편 방송"
    },
    {
      id: "prog-16",
      file: "키즈박스 다이노소어.mp4",
      src: "mov/키즈박스 다이노소어.mp4",
      durationSec: 2739,
      title: "키즈박스 다이노소어",
      category: "특집 애니메이션",
      emoji: "🦕",
      color: "#06D6A0",
      desc: "키즈박스와 함께하는 다이노소어 특집 장편 방송"
    },
    {
      id: "prog-17",
      file: "토이스 키즈박스.mp4",
      src: "mov/토이스 키즈박스.mp4",
      durationSec: 1393,
      title: "토이스 키즈박스",
      category: "특집 애니메이션",
      emoji: "🧸",
      color: "#FFD166",
      desc: "키즈박스와 함께하는 토이스 특집 방송"
    },
    {
      id: "prog-18",
      file: "코리아 카툰 타임 스쿨  사운드.mp4",
      src: "mov/코리아 카툰 타임 스쿨  사운드.mp4",
      durationSec: 29,
      title: "코리아 카툰 타임 스쿨",
      category: "오리지널 애니메이션",
      emoji: "🏫",
      color: "#FF6B9D",
      desc: "키즈박스 오리지널 코리아 카툰 타임 스쿨 사운드 버전"
    }
  ]
};
