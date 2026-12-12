
const characterForm = document.getElementById("characterForm");
const createRoomButton = document.getElementById("createRoomButton");
const statusMessage = document.getElementById("statusMessage");
const roomResult = document.getElementById("roomResult");
const roomCodeElement = document.getElementById("roomCode");
const copyRoomCodeButton = document.getElementById("copyRoomCodeButton");

// 안내 메시지 표시
function showMessage(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.display = "block";
  statusMessage.style.background = isError ? "#fff0f0" : "#eef3ff";
  statusMessage.style.color = isError ? "#c0392b" : "#4056a1";
}

// 인물 정보 수집
function getCharacterData() {
  return {
    name: document.getElementById("characterName").value.trim(),
    type: document.getElementById("characterType").value,
    introduction: document.getElementById("characterIntroduction").value.trim(),
    personality: document.getElementById("characterPersonality").value.trim(),
    speakingStyle: document.getElementById("characterSpeakingStyle").value.trim(),
    studentGrade: document.getElementById("characterStudentGrade").value,
    learningGoal: document.getElementById("characterLearningGoal").value.trim()
  };
}

// 대화방 생성
characterForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const character = getCharacterData();

  createRoomButton.disabled = true;
  createRoomButton.textContent = "대화방을 만들고 있어요...";
  roomResult.style.display = "none";
  statusMessage.style.display = "none";

  try {
    const response = await fetch("/api/create-room", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ character })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "대화방 생성에 실패했습니다.");
    }

    roomCodeElement.textContent = result.roomCode;
    roomResult.style.display = "block";

    showMessage("대화방이 성공적으로 생성되었습니다!");

  } catch (error) {
    console.error("Room creation error:", error);
    showMessage(error.message || "대화방 생성 중 문제가 발생했습니다.", true);

  } finally {
    createRoomButton.disabled = false;
    createRoomButton.textContent = "대화방 만들기";
  }
});

// 방 코드 복사
copyRoomCodeButton.addEventListener("click", async function () {
  const code = roomCodeElement.textContent.trim();

  if (!code) return;

  try {
    await navigator.clipboard.writeText(code);
    copyRoomCodeButton.textContent = "복사 완료!";
  } catch (error) {
    showMessage("코드 복사에 실패했습니다. 방 코드를 직접 복사해 주세요.", true);
  }
});
