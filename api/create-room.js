
const { supabaseFetch } = require("./_utils");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST 요청만 허용됩니다."
    });
  }

  try {
    const { character } = req.body || {};

    // 필수 항목 확인
    const requiredFields = [
      "name",
      "type",
      "introduction",
      "personality",
      "speakingStyle",
      "studentGrade",
      "learningGoal"
    ];

    if (
      !character ||
      typeof character !== "object" ||
      Array.isArray(character) ||
      requiredFields.some(
        field =>
          typeof character[field] !== "string" ||
          !character[field].trim()
      )
    ) {
      return res.status(400).json({
        error: "필수 항목을 모두 입력해 주세요."
      });
    }

    // 인물 정보 크기 제한
    if (JSON.stringify(character).length > 20000) {
      return res.status(400).json({
        error: "입력한 인물 정보가 너무 깁니다."
      });
    }

    // Supabase RPC 함수 호출
    const roomCode = await supabaseFetch(
      "rpc/create_room",
      {
        method: "POST",
        body: JSON.stringify({
          p_character: character
        })
      }
    );

    if (
      typeof roomCode !== "string" ||
      !/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode)
    ) {
      throw new Error("올바르지 않은 방 코드가 반환되었습니다.");
    }

    return res.status(201).json({
      success: true,
      roomCode
    });

  } catch (error) {
    console.error("Create room error:", error);

    return res.status(500).json({
      error: "대화방을 만들지 못했습니다. 서버 설정을 확인해 주세요."
    });
  }
};
