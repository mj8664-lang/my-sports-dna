import React, { useState, useEffect, useMemo } from 'react';
import { 
  RotateCcw, Award, Brain, Zap, Heart, 
  CheckCircle2, AlertCircle, 
  Check, Info, Lightbulb, 
  UserCheck, Share2, Sparkles,
  Trophy, Activity, Compass, ShieldCheck,
  Dna, Flame, Gauge
} from 'lucide-react';

// Firebase 라이브러리
import { initializeApp } from 'firebase/app';
import { 
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, doc, setDoc, getDoc 
} from 'firebase/firestore';

/**
 * [🚨 설정 완료] 
 * 사용자님의 실제 Firebase 프로젝트 정보를 정확하게 적용했습니다.
 */
let firebaseConfig;
try {
  firebaseConfig = JSON.parse(__firebase_config);
} catch (e) {
  firebaseConfig = {
    apiKey: "AIzaSyCanx-G0Oi-x-K9nEo6n_xWJEEZd4zbhII",
    authDomain: "sports-dna.firebaseapp.com",
    projectId: "sports-dna",
    storageBucket: "sports-dna.firebasestorage.app",
    messagingSenderId: "906780603353",
    appId: "1:906780603353:web:61adfdea0529c0ffc29fc8",
    measurementId: "G-DDE5ME4TT2"
  };
}

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'my-sports-dna-app';

export default function App() {
  const [user, setUser] = useState(null);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); 
  const [isLoading, setIsLoading] = useState(true);
  const [shareStatus, setShareStatus] = useState(false);

  // 진행도 계산 (ReferenceError 방지)
  const progress = useMemo(() => {
    const answeredCount = Object.keys(answers).length;
    return (answeredCount / 20) * 100;
  }, [answers]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) { 
        console.error("인증 실패:", err);
        setIsLoading(false); 
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) { loadData(currentUser.uid); }
    });
    return () => unsubscribe();
  }, []);

  const loadData = async (uid) => {
    if (!uid) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'users', uid, 'diagnosticData', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        if (data.answers) setAnswers(data.answers);
        if (data.isCompleted) setShowResult(true);
      }
    } catch (err) { 
      console.warn("데이터를 불러오지 못했습니다.");
    } finally { 
      setIsLoading(false); 
    }
  };

  const handleSave = async (isCompleted = false) => {
    if (!user) return;
    setSaveStatus('saving');
    try {
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'diagnosticData', 'current');
      await setDoc(docRef, {
        answers,
        isCompleted,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (err) { 
      setSaveStatus(null); 
    }
  };

  const sections = [
    {
      id: 'body',
      title: '신체 제어 및 협응력',
      icon: <Zap size={20} />,
      color: '#3b82f6',
      questions: [
        { id: 'q1', text: '새로운 폼이나 동작을 보여주면 금방 비슷하게 따라 하는가?' },
        { id: 'q2', text: '도구(라켓, 공 등)를 쥐어줬을 때 금방 능숙하게 다루는가?' },
        { id: 'q3', text: '한 발 서기나 중심 잡기 동작을 흔들림 없이 수행하는가?' },
        { id: 'q4', text: '움직임이 무겁지 않고 가볍고 탄력 있는 느낌이 드는가?' },
        { id: 'q5', text: '날아오는 물체나 상대의 움직임에 즉각 반응하는가?' },
      ]
    },
    {
      id: 'iq',
      title: '상황 판단 및 경기 지능',
      icon: <Brain size={20} />,
      color: '#a855f7',
      questions: [
        { id: 'q6', text: '경기나 놀이 중 본인이 현재 어느 위치에 있어야 하는지 아는가?' },
        { id: 'q7', text: '공이나 상대방이 어디로 움직일지 미리 예측하고 움직이는가?' },
        { id: 'q8', text: '작전이나 전략 설명을 들었을 때 실제 플레이에 적용하려 하는가?' },
        { id: 'q9', text: '실수나 돌발 상황에서도 당황하지 않고 즉시 평정심을 찾는가?' },
        { id: 'q10', text: '주변 상황을 살피며 동료나 상대의 의도를 파악해 영리하게 대처하는가?' },
      ]
    },
    {
      id: 'energy',
      title: '신체 엔진 및 파워',
      icon: <Flame size={20} />,
      color: '#10b981',
      questions: [
        { id: 'q11', text: '또래에 비해 지치지 않고 오랫동안 뛰어놀 수 있는가?' },
        { id: 'q12', text: '순간적으로 달려나가는 힘(순발력)이 뛰어난가?' },
        { id: 'q13', text: '몸이 유연하여 부상 위험 없이 동작이 시원시원한가?' },
        { id: 'q14', text: '격렬한 운동 후에도 회복 속도가 빠르고 금방 활력을 되찾는가?' },
        { id: 'q15', text: '필요한 순간에 폭발적인 힘을 집중해서 낼 수 있는가?' },
      ]
    },
    {
      id: 'mental',
      title: '학습 태도 및 회복탄력성',
      icon: <ShieldCheck size={20} />,
      color: '#f43f5e',
      questions: [
        { id: 'q16', text: '어려운 동작이 안 되어도 포기하지 않고 반복해서 연습하는가?' },
        { id: 'q17', text: '지도자의 피드백을 수용하고 고치려는 태도가 좋은가?' },
        { id: 'q18', text: '승패와 상관없이 운동 시간 자체를 진심으로 즐거워하는가?' },
        { id: 'q19', text: '본인의 실력이 향상되는 과정에서 큰 성취감을 느끼는가?' },
        { id: 'q20', text: '지루할 수 있는 기초 훈련도 성실하게 끝까지 참여하는가?' },
      ]
    }
  ];

  const resultAnalysis = useMemo(() => {
    if (Object.keys(answers).length < 20) return null;

    const scores = { body: 0, iq: 0, energy: 0, mental: 0 };
    sections.forEach(s => {
      s.questions.forEach(q => {
        scores[s.id] += (answers[q.id] || 0);
      });
    });

    const totalSense = Object.values(answers).filter(v => v === 2).length;
    const maxArea = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);

    if (totalSense >= 14) return {
      type: "🏆 올라운드 엘리트 마스터",
      desc: "축복받은 신체 조건과 영리한 두뇌를 동시에 갖춘 최상위 1%의 잠재력을 가졌습니다. 어떤 스포츠에서도 에이스가 될 수 있는 천부적인 감각을 보유하고 있습니다.",
      sports: "축구(플레이메이커), 테니스, 펜싱, 야구(투수), 골프",
      strengths: ["압도적인 습득력", "극한의 위기 상황 평정심", "천부적인 신체 협응력", "빠른 전략 이해"],
      risks: ["쉬운 성공으로 인한 노력 경시 주의", "오버트레이닝 부상 위험", "실패 경험 부족으로 인한 멘탈 위기"],
      advice: "아이는 이미 또래 수준을 넘어섰습니다. 단순히 '잘한다'는 칭찬보다 전문적인 엘리트 코스 상담을 통해 더 높은 한계에 도전해볼 가치가 충분합니다.",
      parenting: "결과보다 '과정의 디테일'을 칭찬해주세요. 아이의 자부심을 건강한 도전 의식으로 연결하는 것이 부모님의 핵심 역할입니다."
    };

    if (maxArea === 'iq') return {
      type: "🧠 영리한 전략가 (Game Changer)",
      desc: "피지컬보다 '수싸움'에 능하며 경기의 흐름을 읽는 눈이 아주 탁월한 사령관 유형입니다. 전체 상황을 조망하고 최적의 판단을 내리는 능력이 뛰어납니다.",
      sports: "농구(가드), 배구(세터), 축구(미드필더), 탁구, 사격",
      strengths: ["탁월한 공간 인지력", "동료를 활용하는 시야", "심리적 우위 선점", "빠른 작전 수행력"],
      risks: ["피지컬 경합 시의 위축 가능성", "체력 저하시 판단력 급감", "정밀하지 못한 투박한 동작"],
      advice: "아이의 가장 큰 무기는 머리입니다. 화려한 기술보다는 운동의 원리를 이해하는 훈련이 효과적이며, 부족한 기초 근력을 보강하면 누구도 막을 수 없는 선수가 됩니다.",
      parenting: "훈련 후 아이와 함께 플레이 장면을 복기하며 대화를 나눠보세요. 부모님과의 사고 공유가 아이를 더 똑똑하게 만듭니다."
    };

    if (maxArea === 'body') return {
      type: "🎨 테크니컬 아티스트",
      desc: "몸을 다루는 미세 감각이 예술적입니다. 기술 습득이 유연하며 동작의 완성도가 매우 높은 유형입니다. 도구와의 일체감이 매우 높습니다.",
      sports: "체조, 피겨스케이팅, 배드민턴, 골프, 야구(야수), 볼링",
      strengths: ["부드러운 신체 가동 범위", "정교한 도구 조작력", "안정적인 밸런스 유지", "창의적인 퍼포먼스"],
      risks: ["단조로운 체력 훈련 기피", "정체기 시의 심리적 기복", "폭발적인 힘(파워) 부족"],
      advice: "타고난 감각에 의존하기보다, 그 화려한 기술을 뒷받침할 수 있는 강한 하체와 체력을 병행해야 부상 없이 오래 성장합니다.",
      parenting: "아이의 예쁜 폼이나 멋진 움직임을 영상으로 자주 기록해 보여주세요. 자신의 모습을 객관화하는 것이 최고의 동기부여가 됩니다."
    };

    if (maxArea === 'energy') return {
      type: "🔥 무한동력 엔진 몬스터",
      desc: "지치지 않는 체력과 강력한 에너지를 가졌습니다. 성실함과 엄청난 활동량으로 상대를 압도하는 '워크에틱'의 정점입니다.",
      sports: "수영, 육상, 트라이애슬론, 축구(윙백), 유도, 레슬링",
      strengths: ["폭발적인 순발력", "압도적인 회복 탄력성", "꺾이지 않는 강한 투지", "반복 훈련 집중력"],
      risks: ["정교한 미세 기술 부족", "과격한 플레이로 인한 부상 주의", "초반 결과 미비 시의 조급함"],
      advice: "강력한 엔진을 정교하게 제어할 '컨트롤' 기술 훈련에 집중해야 합니다. 체력이라는 가장 무거운 무기를 이미 가졌으므로 조급해할 필요 없습니다.",
      parenting: "아이의 끈기를 높게 평가해주세요. '네 지치지 않는 열정이 팀을 살렸어'라는 격려가 아이의 엔진을 계속 돌리는 연료가 됩니다."
    };

    return {
      type: "🌱 밸런스형 유망주",
      desc: "전 분야가 고르게 발달 중이며 어떤 상황에서도 적응력이 높은 '무한한 가능성'의 도화지입니다. 특정 종목을 정하기 전 다양한 탐색이 가능한 시기입니다.",
      sports: "핸드볼, 탁구, 배드민턴, 다양한 종합 스포츠 활동",
      strengths: ["고른 신체 발달", "잠재된 성장 에너지", "기복 없는 안정적 태도", "높은 사회성"],
      risks: ["확실한 필살기(주무기) 부재", "경쟁 상황에서의 적극성 부족", "쉽게 흥미를 잃을 가능성"],
      advice: "지금은 한 우물을 파기보다 여러 운동을 경험하며 아이가 본능적으로 가장 즐거워하는 지점을 찾는 탐색기입니다. 아이만의 무기가 곧 나타날 것입니다.",
      parenting: "아이만의 속도를 믿고 기다려주세요. 조급함만 내려놓는다면 아이는 반드시 자신만의 재능의 꽃을 피울 것입니다."
    };
  }, [answers]);

  const shareResult = () => {
    if (!resultAnalysis) return;
    const text = `우리 아이 운동 DNA 진단 결과: [${resultAnalysis.type}]!! 🏆\n\n"${resultAnalysis.desc}"\n\n지금 바로 확인해보세요! ✨`;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    setShareStatus(true);
    setTimeout(() => setShareStatus(false), 2000);
  };

  if (isLoading) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', color: '#64748b', fontWeight: 'bold' }}>
      <Dna size={48} className="animate-spin text-blue-500 mb-4" />
      <p style={{ width: '100%', textAlign: 'center' }}>DNA 분석 엔진 가동 중...</p>
    </div>
  );

  return (
    <div className="app-container">
      <style>{`
        .app-container { background-color: #f1f5f9; min-height: 100vh; padding: 2rem 1rem; font-family: 'Pretendard', sans-serif; color: #1e293b; }
        .max-width-box { max-width: 600px; margin: 0 auto; }
        .card { background: white; border-radius: 2.5rem; padding: 2.5rem; margin-bottom: 2rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); border: 1px solid #e2e8f0; }
        
        /* 체크 가이드 스타일 */
        .guide-banner { background: #1e293b; color: white; padding: 1.75rem; border-radius: 2rem; margin-bottom: 2.5rem; box-shadow: 0 12px 20px -8px rgba(0,0,0,0.3); }
        .guide-title { display: flex; align-items: center; gap: 0.5rem; color: #60a5fa; font-weight: 900; margin-bottom: 1rem; font-size: 1.1rem; }
        .guide-item { font-size: 0.85rem; line-height: 1.6; margin-bottom: 0.5rem; display: flex; gap: 0.5rem; }
        .guide-label { color: #93c5fd; font-weight: 800; min-width: 45px; }

        .section-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 2rem; padding-bottom: 1.25rem; border-bottom: 2px solid #f1f5f9; }
        .section-title { font-size: 1.25rem; font-weight: 900; }
        .question-box { margin-bottom: 3.5rem; }
        .question-text { font-size: 1.1rem; font-weight: 800; margin-bottom: 1.25rem; line-height: 1.6; color: #334155; }
        .btn-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.75rem; }
        .btn-opt { 
          padding: 1.25rem 0; border-radius: 1.5rem; border: 3.5px solid #f1f5f9; background: #ffffff; 
          font-size: 1rem; font-weight: 900; cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); color: #94a3b8;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }
        .btn-opt:hover { border-color: #e2e8f0; }
        .btn-opt:active { transform: scale(0.92); }

        /* [중요] 버튼 활성화 시 색상 변경 코드 */
        .btn-opt.active-selection { 
          background-color: #2563eb !important; 
          color: #ffffff !important; 
          border-color: #2563eb !important;
          box-shadow: 0 8px 15px rgba(37, 99, 235, 0.3) !important;
          transform: translateY(-2px);
        }

        .sticky-progress { position: sticky; top: 1rem; z-index: 100; background: rgba(255,255,255,0.95); backdrop-filter: blur(12px); padding: 1.5rem; border-radius: 2rem; border: 1px solid #e2e8f0; margin-bottom: 2.5rem; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .progress-bar-bg { width: 100%; height: 0.85rem; background: #f1f5f9; border-radius: 999px; overflow: hidden; margin-top: 0.6rem; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #3b82f6, #2563eb); transition: width 0.5s ease-out; }
        
        .btn-main { 
          width: 100%; padding: 1.5rem; border-radius: 2rem; background: #2563eb; color: white; 
          font-size: 1.2rem; font-weight: 900; border: none; cursor: pointer; 
          box-shadow: 0 15px 30px -5px rgba(37, 99, 235, 0.4); transition: all 0.3s;
        }
        .btn-main:disabled { background: #cbd5e1; box-shadow: none; cursor: not-allowed; }

        .result-header { background: linear-gradient(135deg, #1e3a8a, #4338ca); padding: 5rem 2rem; text-align: center; color: white; border-radius: 3rem 3rem 0 0; }
        .result-body { padding: 3rem 2.5rem; }
        .result-item-title { display: flex; align-items: center; gap: 0.6rem; font-weight: 900; font-size: 1.25rem; margin-bottom: 1.25rem; color: #0f172a; }
        .result-content-box { background: #f8fafc; padding: 1.75rem; border-radius: 2rem; border: 1.5px solid #f1f5f9; color: #334155; line-height: 1.8; font-weight: 600; margin-bottom: 3rem; }
      `}</style>

      <div className="max-width-box">
        {!showResult ? (
          <>
            <header style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', background: '#eff6ff', color: '#2563eb', padding: '0.6rem 1.25rem', borderRadius: '999px', fontSize: '0.85rem', fontWeight: '900', marginBottom: '1.25rem', border: '1px solid #dbeafe' }}>
                <Activity size={16} /> AI 스포츠 지능 분석 시스템
              </div>
              <h1 style={{ fontSize: '2rem', fontWeight: '900', margin: '0 0 0.75rem 0', letterSpacing: '-1px' }}>우리 아이 운동 DNA 진단</h1>
              <p style={{ color: '#64748b', fontSize: '1rem', fontWeight: '500' }}>아이의 본능적인 감각을 분석하여 최적의 스포츠를 추천합니다</p>
            </header>

            {/* 📍 부모님용 체크 가이드 (기준표) 다시 추가 */}
            <div className="guide-banner">
              <h3 className="guide-title"><Info size={20} /> 체크 가이드 (관찰 기준)</h3>
              <div className="guide-item">
                <span className="guide-label">노력:</span> 
                <span>가르쳐줘도 배우는 데 시간이 아주 오래 걸리고 동작이 서툽니다.</span>
              </div>
              <div className="guide-item">
                <span className="guide-label">중간:</span> 
                <span>설명하면 곧잘 따라오며, 연습하면 또래만큼 무난하게 해냅니다.</span>
              </div>
              <div className="guide-item">
                <span className="guide-label">감각:</span> 
                <span>시범 한 번에 바로 하거나 가르치지 않아도 본능적으로 몸을 잘 씁니다.</span>
              </div>
            </div>

            <div className="sticky-progress">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', fontWeight: '900' }}>
                <span style={{ color: '#64748b' }}>분석 진행률</span>
                <span style={{ color: '#2563eb' }}>{Math.round(progress)}%</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
            </div>

            {sections.map((section) => (
              <div key={section.id} className="card">
                <div className="section-header">
                  <div style={{ background: section.color, color: 'white', padding: '0.6rem', borderRadius: '1rem' }}>{section.icon}</div>
                  <h2 className="section-title">{section.title}</h2>
                </div>
                {section.questions.map((q, idx) => (
                  <div key={q.id} className="question-box">
                    <p className="question-text">
                      <span style={{ color: '#2563eb', marginRight: '0.5rem' }}>Q{idx + 1}.</span> {q.text}
                    </p>
                    <div className="btn-grid">
                      {['노력', '중간', '감각'].map((label, i) => (
                        <button
                          key={i}
                          onClick={() => setAnswers({...answers, [q.id]: i})}
                          className={`btn-opt ${answers[q.id] === i ? 'active-selection' : ''}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            <footer style={{ paddingBottom: '6rem' }}>
              <button 
                disabled={Object.keys(answers).length < 20}
                onClick={() => { handleSave(true); setShowResult(true); window.scrollTo(0,0); }}
                className="btn-main"
              >
                심층 분석 리포트 확인하기
              </button>
            </footer>
          </>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="result-header">
              <Award size={80} color="#fde047" style={{ margin: '0 auto 1.5rem', filter: 'drop-shadow(0 4px 15px rgba(0,0,0,0.3))' }} />
              <h2 style={{ fontSize: '2.5rem', fontWeight: '900', letterSpacing: '-1px' }}>{resultAnalysis.type}</h2>
            </div>

            <div className="result-body">
              <div className="result-item-title"><Compass className="w-6 h-6 text-blue-600" /> 종합 DNA 분석</div>
              <div className="result-content-box" style={{ fontSize: '1.2rem', background: '#eff6ff', color: '#1e40af' }}>
                "{resultAnalysis.desc}"
              </div>

              <div className="result-item-title"><Trophy className="w-6 h-6 text-orange-500" /> 추천 스포츠</div>
              <div className="result-content-box" style={{ fontWeight: '900', color: '#c2410c', textAlign: 'center', fontSize: '1.3rem' }}>
                {resultAnalysis.sports}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '3rem' }}>
                <div style={{ background: '#f0fdf4', padding: '1.5rem', borderRadius: '2rem' }}>
                  <div className="result-item-title" style={{ fontSize: '1rem', color: '#15803d' }}><CheckCircle2 size={18} /> 핵심 강점</div>
                  <ul style={{ padding: 0, listStyle: 'none', fontSize: '0.9rem', color: '#166534', fontWeight: '700' }}>
                    {resultAnalysis.strengths.map((s, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>• {s}</li>)}
                  </ul>
                </div>
                <div style={{ background: '#fff1f2', padding: '1.5rem', borderRadius: '2rem' }}>
                  <div className="result-item-title" style={{ fontSize: '1rem', color: '#be123c' }}><AlertCircle size={18} /> 보완 및 주의</div>
                  <ul style={{ padding: 0, listStyle: 'none', fontSize: '0.9rem', color: '#9f1239', fontWeight: '700' }}>
                    {resultAnalysis.risks.map((r, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>• {r}</li>)}
                  </ul>
                </div>
              </div>

              <div className="result-item-title"><Lightbulb className="w-6 h-6 text-yellow-500" /> 전문가 맞춤 조언</div>
              <div className="result-content-box" style={{ fontSize: '1rem' }}>{resultAnalysis.advice}</div>

              <div className="result-item-title"><UserCheck className="w-6 h-6 text-indigo-500" /> 부모님을 위한 가이드</div>
              <div className="result-content-box" style={{ background: '#1e293b', color: '#f8fafc', fontSize: '1.05rem', fontStyle: 'italic' }}>
                "{resultAnalysis.parenting}"
              </div>

              <button 
                onClick={shareResult}
                className="btn-main" 
                style={{ background: shareStatus ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}
              >
                {shareStatus ? <Check size={24}/> : <Sparkles size={24} />}
                {shareStatus ? '리포트 복사 완료!' : '우리 아이 재능 자랑하기 ✨'}
              </button>
              
              <button 
                onClick={() => { if(window.confirm("진단 데이터를 초기화하고 다시 시작할까요?")) { setAnswers({}); setShowResult(false); window.scrollTo(0,0); }}}
                style={{ width: '100%', marginTop: '2.5rem', background: 'none', border: 'none', color: '#94a3b8', fontSize: '1rem', fontWeight: '900', cursor: 'pointer' }}
              >
                <RotateCcw className="w-4 h-4 inline mr-1" /> 처음부터 다시 진단하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}