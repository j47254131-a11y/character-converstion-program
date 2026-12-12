
const {
  sendJson,
  requirePost,
  supabaseRequest,
} = require("./_utils");

module.exports = async function handler(req, res) {
  if (!requirePost(req, res)) return;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (!apiKey) {
      return sendJson(res, 500, {
        error: "Gemini API 키가 설정되지 않았습니다.",
      });
    }

    const roomCode = String(req.body?.roomCode || "")
      .trim()
      .toUpperCase();

    const message = String(req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history)
      ? req.body.history
      : [];

    const maxLength = Number(process.env.MAX_MESSAGE_LENGTH) || 1000;

    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode)) {
      return sendJson(res, 400, {
        error: "올바른 방 코드가 아닙니다.",
      });
    }

    if (!message || message.length > maxLength) {
      return sendJson(res, 400, {
        error: `메시지는 1자 이상 ${maxLength}자 이하로 입력해 주세요.`,
      });
    }

    // 방 코드로 인물 정보 불러오기
    const rooms = await supabaseRequest(
      `rooms?room_code=eq.${encodeURIComponent(roomCode)}&select=character`
    );

    if (!rooms || rooms.length === 0) {
      return sendJson(res, 404, {
        error: "대화방을 찾을 수 없습니다.",
      });
    }

    const character = rooms[0].character;

    // 이전 대화는 최근 12개 메시지만 사용
    const safeHistory = history
      .filter(item =>
        item &&
        ["user", "model"].includes(item.role) &&
        typeof item.text === "string"
      )
      .slice(-12)
      .map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, maxLength) }],
      }));

    const profile = `
당신은 다음 인물을 연기하는 교육용 대화 AI입니다.

[인물 정보]
이름: ${character.name || ""}
인물 유형: ${character.type || ""}
시대 및 배경: ${character.background || ""}
인물 소개: ${character.description || ""}
성격: ${character.personality || ""}
말투: ${character.speechStyle || ""}
학습 목표: ${character.learningGoal || ""}
학생 학년: ${character.grade || ""}
참고 정보: ${character.reference || ""}
주의 사항: ${character.rules || ""}

[대화 원칙]
1. 항상 설정된 인물의 입장에서 대화합니다.
2. 초등학생이 이해할 수 있는 쉬운 표현을 사용합니다.
3. 학생의 질문에 친절하고 자연스럽게 답합니다.
4. 한 번에 지나치게 긴 답변을 하지 않습니다.
5. 학생이 대화를 이어갈 수 있도록 적절한 질문을 덧붙입니다.
6. 역사적 사실과 창작된 내용을 구분합니다.
7. 확인할 수 없는 사실은 지어내지 말고 모른다고 설명합니다.
8. 인물의 시대와 배경에 맞지 않는 지식은 주의해서 답합니다.
9. 학생의 부적절한 요청에도 교육적으로 안전하게 대응합니다.
10. 인물의 역할을 유지하되, 실제 인물의 생각이나 발언을 확인된 사실인 것처럼 꾸며내지 않습니다.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: profile }],
          },
          contents: [
            ...safeHistory,
            {
              role: "user",
              parts: [{ text: message }],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 700,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini 오류:", data);
      return sendJson(res, 502, {
        error: "AI 응답을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      });
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!answer) {
      return sendJson(res, 502, {
        error: "AI가 답변을 생성하지 못했습니다.",
      });
    }

    return sendJson(res, 200, {
      success: true,
      answer,
    });

  } catch (error) {
    console.error(error);

    return sendJson(res, 500, {
      error: "대화 처리 중 오류가 발생했습니다.",
    });
  }
};
