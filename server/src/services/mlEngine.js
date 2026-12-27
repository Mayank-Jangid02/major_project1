/**
 * Machine Learning & Data Analytics Scoring Engine for CareerPath AI
 * Handles Vector Similarity, Skill Gap Analysis, Course Ranking, and Placement Readiness.
 */

// Skill mapping weights
const SKILL_LEVEL_MAP = {
  'Beginner': 40,
  'Intermediate': 70,
  'Advanced': 95
};

export const calculateSkillScore = (level) => {
  if (typeof level === 'number') return Math.min(100, Math.max(0, level));
  return SKILL_LEVEL_MAP[level] || 30;
};

/**
 * Calculates Career Match Percentage using Multi-Factor Weighted Scoring
 */
export const calculateCareerMatch = (user, career) => {
  const userSkills = user.skills || [];
  const userInterests = user.interests || [];
  const userDegree = user.education?.degree || '';
  const userBranch = user.education?.branch || '';
  const assessmentScore = user.assessmentResults?.score || 65;

  // 1. Skill Match Component (45% weight)
  let skillMatchSum = 0;
  let maxSkillWeight = 0;
  const userSkillMap = new Map();

  userSkills.forEach(s => {
    const val = calculateSkillScore(s.level || s.score);
    userSkillMap.set(s.name.toLowerCase(), val);
  });

  (career.requiredSkills || []).forEach(req => {
    const reqScore = req.requiredLevel || 80;
    const reqName = (req.name || '').toLowerCase();
    maxSkillWeight += reqScore;

    let userVal = userSkillMap.get(reqName) || 0;
    if (!userVal) {
      for (const [k, v] of userSkillMap.entries()) {
        if (k.includes(reqName) || reqName.includes(k)) {
          userVal = v;
          break;
        }
      }
    }
    skillMatchSum += Math.min(userVal, reqScore);
  });

  const skillScore = maxSkillWeight > 0 ? (skillMatchSum / maxSkillWeight) * 100 : 50;

  // 2. Interest Alignment Component (25% weight)
  let interestMatch = 50;
  const careerTitleLower = (career.title || '').toLowerCase();
  const careerCatLower = (career.category || '').toLowerCase();
  const careerIndustries = career.industries || [];

  if (userInterests.length > 0) {
    const matched = userInterests.filter(i => {
      const il = i.toLowerCase();
      return careerTitleLower.includes(il) ||
        careerCatLower.includes(il) ||
        careerIndustries.some(ind => ind.toLowerCase().includes(il));
    });
    if (matched.length >= 2) {
      interestMatch = 95;
    } else if (matched.length === 1) {
      interestMatch = 85;
    } else {
      interestMatch = 45;
    }
  }

  // 3. Academic & Assessment Fit (20% weight)
  let academicFit = 60;
  const combinedEdu = `${userDegree} ${userBranch}`.toLowerCase();
  if (combinedEdu.includes('computer') || combinedEdu.includes('it') || combinedEdu.includes('software')) {
    if ((career.category || '').includes('Development') || (career.category || '').includes('Tech')) academicFit += 25;
  }
  if (combinedEdu.includes('data') || combinedEdu.includes('math') || combinedEdu.includes('stats')) {
    if ((career.title || '').includes('Data') || (career.title || '').includes('ML')) academicFit += 30;
  }
  academicFit = Math.min(100, (academicFit + assessmentScore) / 2);

  // 4. Goal Preference Fit (10% weight)
  let goalFit = 75;
  if (user.careerGoals?.preferredCareer && 
      careerTitleLower.includes(user.careerGoals.preferredCareer.toLowerCase())) {
    goalFit = 95;
  }

  // Weighted overall match score calculation
  const overallMatch = Math.round(
    (skillScore * 0.45) + 
    (interestMatch * 0.25) + 
    (academicFit * 0.20) + 
    (goalFit * 0.10)
  );

  const boundedScore = Math.min(98, Math.max(45, overallMatch));

  // Dynamic "Why this career matches" generation
  const whyMatches = [];
  const topSkillsText = (career.requiredSkills || []).slice(0, 2).map(s => s.name).join(', ') || 'core domain skills';
  if (skillScore >= 60) {
    whyMatches.push(`Strong overlap with core required skills like ${topSkillsText}.`);
  } else {
    whyMatches.push(`Foundational technical alignment with potential for rapid growth.`);
  }

  if (userInterests.some(i => careerTitleLower.includes(i.toLowerCase()))) {
    whyMatches.push(`Directly fits your expressed interest in ${career.title}.`);
  } else {
    whyMatches.push(`High market growth trajectory (${career.growthRate || '+20% YoY'}) matching your industry vision.`);
  }

  if (assessmentScore >= 70) {
    whyMatches.push(`High quantitative & logical problem-solving assessment score (${assessmentScore}%).`);
  }

  return {
    matchScore: boundedScore,
    whyMatches,
    skillScore: Math.round(skillScore),
    interestMatch: Math.round(interestMatch),
    academicFit: Math.round(academicFit)
  };
};

/**
 * Calculates Skill Gap Matrix for a given user vs career
 */
export const calculateSkillGapMatrix = (user, career) => {
  const userSkills = user.skills || [];
  const userSkillMap = new Map();

  userSkills.forEach(s => {
    userSkillMap.set(s.name.toLowerCase(), calculateSkillScore(s.level || s.score));
  });

  const gapAnalysis = (career.requiredSkills || []).map(req => {
    const reqScore = req.requiredLevel || 80;
    const reqNameLower = (req.name || '').toLowerCase();
    let currentScore = userSkillMap.get(reqNameLower);
    if (currentScore === undefined) {
      for (const [k, v] of userSkillMap.entries()) {
        if (k.includes(reqNameLower) || reqNameLower.includes(k)) {
          currentScore = v;
          break;
        }
      }
    }
    if (currentScore === undefined) currentScore = 20;

    const gap = Math.max(0, reqScore - currentScore);

    let priority = 'Low';
    if (gap >= 25) priority = 'High';
    else if (gap >= 10) priority = 'Medium';

    const actionSteps = gap > 0 ? [
      `Bridge the ${gap}% gap in ${req.name} through structured hands-on modules`,
      `Build 1–2 portfolio mini-projects applying ${req.name} in production scenarios`,
      `Complete 20+ interview and practical challenges focused on ${req.name}`
    ] : [
      `Maintain mastery in ${req.name} and mentor peers or tackle advanced architectures`,
      `Apply ${req.name} in your capstone project for ${career.title || 'your target role'}`
    ];

    return {
      skill: req.name,
      current: currentScore,
      required: reqScore,
      gap: gap,
      priority: priority,
      recommendation: `Target +${gap}% mastery: Complete ${req.name} fundamentals, practice projects, and assessment modules.`,
      actionSteps
    };
  });

  // Sort by highest gap priority first
  gapAnalysis.sort((a, b) => b.gap - a.gap);

  return gapAnalysis;
};

/**
 * Calculates Placement Readiness Score & Breakdown
 * Configurable weights: Technical 30%, DSA/Aptitude 20%, Projects 15%, Resume 10%, Communication 10%, Interview 15%
 */
export const calculatePlacementReadiness = (user) => {
  const userSkills = user.skills || [];
  const assessmentScore = user.assessmentResults?.score || 60;
  const projects = user.projects || [];
  const resumePresent = Boolean(user.resumeLink && user.resumeLink.trim().length > 5);

  // Technical Score calculation
  let techSum = 0;
  userSkills.forEach(s => {
    techSum += calculateSkillScore(s.level || s.score);
  });
  const techScore = userSkills.length > 0 ? Math.min(100, Math.round(techSum / userSkills.length)) : 50;

  // DSA & Aptitude Score calculation
  const dsaSkill = userSkills.find(s => s.name.toLowerCase().includes('dsa') || s.name.toLowerCase().includes('data structure'));
  const dsaScore = dsaSkill ? calculateSkillScore(dsaSkill.level || dsaSkill.score) : Math.max(40, assessmentScore - 10);
  const aptitudeScore = Math.round((dsaScore + assessmentScore) / 2);

  // Projects Score calculation
  let projectScore = 30;
  if (projects.length >= 2) projectScore = 90;
  else if (projects.length === 1) projectScore = 65;

  // Resume Score calculation
  const resumeScore = resumePresent ? 85 : 40;

  // Communication & Soft Skills Score
  const commSkill = userSkills.find(s => s.name.toLowerCase().includes('communication') || s.name.toLowerCase().includes('english'));
  const commScore = commSkill ? calculateSkillScore(commSkill.level || commSkill.score) : 70;

  // Interview Prep Score
  const interviewScore = Math.round((techScore * 0.4) + (aptitudeScore * 0.4) + (commScore * 0.2));

  // Overall Weighted Score
  const overallReadiness = Math.round(
    (techScore * 0.30) +
    (aptitudeScore * 0.20) +
    (projectScore * 0.15) +
    (resumeScore * 0.10) +
    (commScore * 0.10) +
    (interviewScore * 0.15)
  );

  // Actionable feedback generation
  const strengths = [];
  const areasToImprove = [];
  const recommendedActions = [];

  if (techScore >= 70) strengths.push('Solid technical knowledge across core domain technologies.');
  else areasToImprove.push('Technical proficiency needs enhancement in specialized tools.');

  if (aptitudeScore >= 70) strengths.push('Strong logical reasoning and algorithmic problem-solving abilities.');
  else {
    areasToImprove.push('Data Structures & Quantitative Aptitude speed and accuracy.');
    recommendedActions.push('Solve 2 DSA problems daily and complete timed quantitative aptitude quizzes.');
  }

  if (projects.length >= 2) strengths.push('Good practical exposure with multiple hands-on projects.');
  else {
    areasToImprove.push('Limited practical portfolio projects.');
    recommendedActions.push('Build 1 full-stack/domain major project with live deployment link.');
  }

  if (!resumePresent) {
    areasToImprove.push('Missing uploaded or updated ATS resume.');
    recommendedActions.push('Build or upload your professional ATS-optimized student resume.');
  }

  if (recommendedActions.length === 0) {
    recommendedActions.push('Participate in 2 mock technical interview sessions to boost placement confidence.');
  }

  return {
    overallReadiness: Math.min(96, Math.max(35, overallReadiness)),
    breakdown: {
      technicalSkills: techScore,
      aptitudeDSA: aptitudeScore,
      projects: projectScore,
      resume: resumeScore,
      communication: commScore,
      interviewPrep: interviewScore
    },
    strengths,
    areasToImprove,
    recommendedActions
  };
};
