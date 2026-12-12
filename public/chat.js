
const characterNameElement = document.getElementById("characterName");
const characterIntroductionElement = document.getElementById("characterIntroduction");
const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");

// 이전 화면에서 전달받은 방 정보
const roomCode = sessionStorage.getItem("currentRoomCode");
const savedCharacter = sessionStorage.getItem("currentCharacter");

let character = null;
let history = [];

// 방 정보 확인
if (!roomCode || !savedCharacter) {
  alert("먼저 선생님이 알려 주신 방 코드로 입장해 주세요.");
  window.location.href = "/student.html";
} else {
  try {
    character = JSON.parse(savedCharacter);

    characterNameElement.textContent =
      character.name + "과(와)의 대화";

    characterIntroductionElement.textContent =
      character.introduction;

    // 기존 안내 메시지 초기화
    chatBox.innerHTML = "";
    addMessage(
      "안녕하세요! 무엇이든 궁금한 것을 물어보세요.",
      "model",
      "안내"
    );

  } catch (error) {
    alert("인물 정보를 불러오지 못했습니다.");
    window.location.href = "/student.html";
  }
}

// 채팅 메시지 화면에 표시
function addMessage(text, role, sender) {
  const messageElement = document.createElement("div");

  messageElement.classList.add("chat-message");

  if (role === "user") {
    messageElement.classList.add("student-message");
  } else {
    messageElement.classList.add("character-message");
  }

  const senderElement = document.createElement("div");
  senderElement.classList.add("message-sender");
  senderElement.textContent = sender;

  const contentElement = document.createElement("div");
  contentElement.textContent = text;

  messageElement.appendChild(senderElement);
  messageElement.appendChild(contentElement);

  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// AI 답변 요청
async function requestAI(message) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      roomCode,
      message,
      history
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "답변을 받아오지 못했습니다."
    );
  }

  return result.reply;
}

// 질문 전송
chatForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (!message) return;

  if (message.length > 2000) {
    alert("질문은 2,000자 이내로 입력해 주세요.");
    return;
  }

  if (!roomCode || !character) {
    alert("대화방 정보를 확인할 수 없습니다.");
    return;
  }

  sendButton.disabled = true;
  sendButton.textContent = "답변 중...";
  messageInput.disabled = true;

  // 학생 질문 표시
  addMessage(message, "user", "나");

  // AI 요청 전 입력창 비우기
  messageInput.value = "";

  try {
    const reply = await requestAI(message);

    // AI 답변 표시
    addMessage(reply, "model", character.name);

    // 다음 대화를 위한 기록 저장
    history.push(
      { role: "user", text: message },
      { role: "model", text: reply }
    );

    // 최근 대화 10개까지만 유지
    history = history.slice(-10);

  } catch (error) {
    console.error("Chat error:", error);

    addMessage(
      "미안해요. 지금은 답변을 만들기 어려워요. 잠시 후 다시 질문해 주세요.",
      "model",
      character.name
    );

  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "보내기";
    messageInput.disabled = false;
    messageInput.focus();
  }
});
