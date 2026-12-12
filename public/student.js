
const joinRoomForm = document.getElementById("joinRoomForm");
const roomCodeInput = document.getElementById("roomCodeInput");
const joinRoomButton = document.getElementById("joinRoomButton");

const messageElement = document.getElementById("message");
const characterInfo = document.getElementById("characterInfo");
const characterName = document.getElementById("characterName");
const characterIntroduction = document.getElementById("characterIntroduction");
const startChatButton = document.getElementById("startChatButton");

let currentRoomCode = "";
let currentCharacter = null;

// 방 코드 입력을 대문자로 변환
roomCodeInput.addEventListener("input", function () {
  this.value = this.value
    .toUpperCase()
    .replace(/[^A-HJ-NP-Z2-9]/g, "")
    .slice(0, 6);
});

// 안내 메시지 표시
function showMessage(message, isError = true) {
  messageElement.textContent = message;
  messageElement.style.color = isError ? "#c0392b" : "#287a4b";
}

// 방 입장
joinRoomForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const roomCode = roomCodeInput.value.trim();

  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode)) {
    showMessage("6자리 방 코드를 정확하게 입력해 주세요.");
    return;
  }

  joinRoomButton.disabled = true;
  joinRoomButton.textContent = "입장 중...";
  characterInfo.style.display = "none";
  showMessage("");

  try {
    const response = await fetch("/api/join-room", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ roomCode })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "방에 입장할 수 없습니다.");
    }

    currentRoomCode = roomCode;
    currentCharacter = result.character;

    characterName.textContent = currentCharacter.name;
    characterIntroduction.textContent =
      currentCharacter.introduction;

    characterInfo.style.display = "block";

    showMessage("대화방에 입장했습니다!", false);

  } catch (error) {
    console.error("Join room error:", error);
    showMessage(error.message || "방 입장 중 문제가 발생했습니다.");

  } finally {
    joinRoomButton.disabled = false;
    joinRoomButton.textContent = "입장하기";
  }
});

// 대화 시작
startChatButton.addEventListener("click", function () {
  if (!currentRoomCode || !currentCharacter) {
    showMessage("먼저 대화방에 입장해 주세요.");
    return;
  }

  sessionStorage.setItem("currentRoomCode", currentRoomCode);
  sessionStorage.setItem(
    "currentCharacter",
    JSON.stringify(currentCharacter)
  );

  window.location.href = "/chat.html";
});
