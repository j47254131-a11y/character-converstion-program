
const { supabaseRequest } = require("./_utils");

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";

  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST 요청만 허용됩니다."
    });
  }

  try {
    const { character } = req.body || {};

    if (
      !character ||
      !character.name ||
      !character.type ||
      !character.introduction ||
      !character.personality ||
      !character.speakingStyle ||
      !character.studentGrade ||
      !character.learningGoal
    ) {
      return res.status(400).json({
        error: "필수 항목을 모두 입력해 주세요."
      });
    }

    if (JSON.stringify(character).length > 20000) {
      return res.status(400).json({
        error: "입력한 인물 정보가 너무 깁니다."
      });
    }

    // 중복된 방 코드가 발생하면 새 코드로 최대 5회 시도
    for (let attempt = 0; attempt < 5; attempt++) {
      const roomCode = generateRoomCode();

      try {
        const result = await supabaseRequest("rooms", {
          method: "POST",
          body: JSON.stringify({
            room_code: roomCode,
            character
          })
        });

        if (result && result.length > 0) {
          return res.status(201).json({
            success: true,
            roomCode: result[0].room_code
          });
        }
      } catch (error) {
        // 고유 코드 충돌이면 다시 시도
        if (attempt === 4) throw error;
      }
    }

    return res.status(500).json({
      error: "방 코드 생성에 실패했습니다. 다시 시도해 주세요."
    });

  } catch (error) {
    console.error("Create room error:", error);

    return res.status(500).json({
      error: "대화방을 만들지 못했습니다. 서버 설정을 확인해 주세요."
    });
  }
};
