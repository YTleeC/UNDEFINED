// 기존 세이브의 인물별 심문 횟수를 이어서 사용한다.
function recordQuestion(person) {
  const previous = st.talk[person] || 0;
  st.talk[person] = previous + 1;
  return previous;
}

function accusationResponse(previous) {
  return previous > 2 ? '주장에는 증거가 필요합니다.' : '저를 의심하는 겁니까?';
}
