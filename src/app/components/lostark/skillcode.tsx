"use client";
import { useState } from "react";

async function fetchSkillCode(nickname: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/lostark/skillcode?nickname=${encodeURIComponent(nickname)}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.code || null;
  } catch {
    return null;
  }
}

export const SkillCodeLoader = () => {
  // Lostark Skill Code fetch states
  const [nickname, setNickname] = useState("");
  const [skillCode, setSkillCode] = useState("");
  const [skillCodeLoading, setSkillCodeLoading] = useState(false);
  const [skillCodeError, setSkillCodeError] = useState("");

  // Lostark Skill Code fetch handler
  const handleFetchSkillCode = async () => {
    setSkillCode("");
    setSkillCodeError("");
    setSkillCodeLoading(true);
    const code = await fetchSkillCode(nickname.trim());
    setSkillCodeLoading(false);
    if (code) {
      setSkillCode(code);
    } else {
      setSkillCodeError("스킬코드를 찾을 수 없습니다.");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(skillCode);
    } catch (error) {
      console.error("복사 실패:", error);
    }
  };

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-amber-400/10 bg-slate-900/80 backdrop-blur-xl shadow-2xl p-10">
      <div className="mb-10 text-center">
        <h1 className="text-5xl font-black tracking-tight text-white">
          로스트아크 스킬코드 조회
        </h1>

        <p className="mt-3 text-slate-400">
          해당 기능은 공식 API가 아닌 크롤링 방식을 통해 데이터를 가져옵니다. 따라서 정확성 및 유지보수를 보장하지 않으며, 문제가 발생할 경우 공유가 중단될 수 있습니다.
        </p>
      </div>

      {/* Lostark Skill Code fetcher UI */}
      <div className="mb-8 p-4 bg-[#23272f] rounded-lg">
        <h2 className="text-xl font-bold mb-2 text-yellow-400 text-center">로스트아크 스킬코드 조회</h2>
        <div className="flex gap-3 mb-2">
          <input
            className="w-[80%] rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 outline-none transition"
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="닉네임 입력"
          />
          <button 
            className="w-[20%] rounded-lg bg-amber-400 px-6 py-3 font-semibold text-slate-950 cursor-pointer transition hover:bg-amber-300 active:scale-95"
            onClick={handleFetchSkillCode}
            disabled={skillCodeLoading || !nickname.trim()}
          >
            {skillCodeLoading ? "조회중..." : "조회하기"}
          </button>
        </div>
        {skillCodeError && <div className="text-red-500 mb-2">{skillCodeError}</div>}
        {skillCode && (
          <div className="mt-8">
            <label className="mb-2 block text-sm text-slate-400 text-center">스킬코드가 성공적으로 불러와졌습니다.</label>
            <div className="flex gap-3">
              <div
                className="w-[80%] rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 outline-none transition truncate"
              >
                {skillCode}
              </div>
              <button
                className="w-[20%] rounded-lg bg-amber-400 px-6 py-3 font-semibold text-slate-950 cursor-pointer transition hover:bg-amber-300 active:scale-95"
                onClick={handleCopy}
              >
                Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}