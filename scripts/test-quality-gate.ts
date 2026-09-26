/**
 * Quality Gate & Regression Penetration Test Suite
 * Daine Elementary School Community Portal (School ID: 107985)
 */

import {
  serializeSession,
  parseSession,
  serializeSessionWebCrypto,
  parseSessionWebCrypto,
  AuthSessionData,
} from '../src/lib/auth/session';
import { loginAction } from '../src/lib/auth/actions';
import { saveGradeAction, saveCoreValuesAction } from '../src/lib/actions/grades';
import { recordAttendanceAction } from '../src/lib/actions/attendance';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${testName} - ${detail || 'Condition not met'}`);
  }
}

async function runPenetrationTests() {
  console.log('\n===============================================================');
  console.log('1. SECURITY & CRYPTOGRAPHIC SESSION PENETRATION TESTS');
  console.log('===============================================================');

  const validSession: AuthSessionData = {
    profileId: 'prof-teacher-elena',
    role: 'teacher',
    email: 'm.santos@daine.deped.gov.ph',
    fullName: 'Gng. Maria Elena Santos',
    title: 'Teacher III / Gurong Tagapayo',
    assignedClassroomId: 'class-room-104',
    createdAt: Date.now(),
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600,
  };

  // 1.1 Legitimate session signing produces <payload>.<signature>
  const token = serializeSession(validSession);
  const parts = token.split('.');
  assert(
    parts.length === 2 && parts[0].length > 0 && parts[1].length === 64,
    'Legitimate session signing produces <payload>.<signature> with 64-char HMAC-SHA256 hex signature',
    `Token: ${token}`
  );

  // 1.2 Valid session parses cleanly
  const parsed = parseSession(token);
  assert(
    parsed !== null &&
      parsed.profileId === validSession.profileId &&
      parsed.role === 'teacher' &&
      parsed.email === validSession.email,
    'Legitimate session token is correctly verified and parsed by parseSession()',
    `Parsed: ${JSON.stringify(parsed)}`
  );

  // 1.3 Tampered session cookie: privilege escalation (role modified to admin without valid signature)
  const decodedPayload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf-8'));
  const tamperedPayload = { ...decodedPayload, role: 'admin', title: 'Principal II' };
  const tamperedBase64 = Buffer.from(JSON.stringify(tamperedPayload)).toString('base64url');
  const tamperedTokenWithOldSig = `${tamperedBase64}.${parts[1]}`;

  const parsedTampered = parseSession(tamperedTokenWithOldSig);
  assert(
    parsedTampered === null,
    'Tampered session cookie (role privilege escalation to admin) returns null and is strictly rejected',
    `Expected null, got: ${JSON.stringify(parsedTampered)}`
  );

  // 1.4 Tampered signature: single character flipped in signature
  const signatureChars = parts[1].split('');
  signatureChars[0] = signatureChars[0] === 'a' ? 'b' : 'a';
  const corruptedSig = signatureChars.join('');
  const tamperedSigToken = `${parts[0]}.${corruptedSig}`;

  const parsedCorruptedSig = parseSession(tamperedSigToken);
  assert(
    parsedCorruptedSig === null,
    'Tampered signature (corrupted HMAC signature hash) returns null and is strictly rejected',
    `Expected null, got: ${JSON.stringify(parsedCorruptedSig)}`
  );

  // 1.5 Expired sessions are rejected
  const expiredSession: AuthSessionData = {
    ...validSession,
    createdAt: Date.now() - 14 * 24 * 3600 * 1000,
    exp: Math.floor(Date.now() / 1000) - 3600, // Expired 1 hour ago
  };
  const expiredToken = serializeSession(expiredSession);
  const parsedExpired = parseSession(expiredToken);
  assert(
    parsedExpired === null,
    'Expired session token (exp in past) returns null and is rejected',
    `Expected null, got: ${JSON.stringify(parsedExpired)}`
  );

  // 1.6 WebCrypto API parity test
  const webCryptoToken = await serializeSessionWebCrypto(validSession);
  const parsedWebCrypto = await parseSessionWebCrypto(webCryptoToken);
  assert(
    parsedWebCrypto !== null && parsedWebCrypto.profileId === validSession.profileId,
    'WebCrypto API serialization & verification produces valid, cross-runtime HMAC session',
    `Parsed WebCrypto: ${JSON.stringify(parsedWebCrypto)}`
  );

  // 1.7 Production demo gating test
  const originalNodeEnv = process.env.NODE_ENV;
  const originalAllowDemo = process.env.ALLOW_DEMO_LOGIN;

  try {
    // Simulate NODE_ENV === 'production' and ALLOW_DEMO_LOGIN === 'false'
    (process.env as any).NODE_ENV = 'production';
    (process.env as any).ALLOW_DEMO_LOGIN = 'false';

    const demoFormData = new FormData();
    demoFormData.append('email', 'm.santos@daine.deped.gov.ph');
    demoFormData.append('password', 'password123');

    const demoLoginResult = await loginAction(demoFormData);
    assert(
      demoLoginResult.success === false &&
        Boolean(demoLoginResult.error?.includes('mahigpit na ipinagbabawal sa production') ||
         demoLoginResult.error?.includes('Hindi tanggap ang kredensyal')),
      'Demo logins are strictly blocked when NODE_ENV === "production" and ALLOW_DEMO_LOGIN === "false"',
      `Result: ${JSON.stringify(demoLoginResult)}`
    );

    // Also verify when ALLOW_DEMO_LOGIN === 'false' in development
    (process.env as any).NODE_ENV = 'development';
    (process.env as any).ALLOW_DEMO_LOGIN = 'false';

    const devBlockedResult = await loginAction(demoFormData);
    assert(
      devBlockedResult.success === false &&
        Boolean(devBlockedResult.error?.includes('mahigpit na ipinagbabawal sa production')),
      'Demo logins are blocked in development when ALLOW_DEMO_LOGIN === "false"',
      `Result: ${JSON.stringify(devBlockedResult)}`
    );
  } finally {
    (process.env as any).NODE_ENV = originalNodeEnv;
    (process.env as any).ALLOW_DEMO_LOGIN = originalAllowDemo;
  }
}

async function runPersistenceActionTests() {
  console.log('\n===============================================================');
  console.log('2. SERVER ACTIONS & STATUTORY PERSISTENCE LOGIC TESTS');
  console.log('===============================================================');

  // Ensure dev environment role fallback is enabled for direct action invocation
  const originalNodeEnv = process.env.NODE_ENV;
  (process.env as any).NODE_ENV = 'development';

  try {
    // 2.1 Grade validation: DepEd Order No. 8, s. 2015 (range 60 to 100)
    console.log('\n  [Sub-suite: saveGradeAction]');
    
    // Test score < 60
    const gradeTooLow = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', 59);
    assert(
      gradeTooLow.success === false && Boolean(gradeTooLow.error?.includes('nasa pagitan ng 60 at 100')),
      'saveGradeAction rejects score < 60 (score=59)',
      `Result: ${JSON.stringify(gradeTooLow)}`
    );

    const gradeNegative = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', -5);
    assert(
      gradeNegative.success === false && Boolean(gradeNegative.error?.includes('nasa pagitan ng 60 at 100')),
      'saveGradeAction rejects negative score (score=-5)',
      `Result: ${JSON.stringify(gradeNegative)}`
    );

    // Test score > 100
    const gradeTooHigh = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', 101);
    assert(
      gradeTooHigh.success === false && Boolean(gradeTooHigh.error?.includes('nasa pagitan ng 60 at 100')),
      'saveGradeAction rejects score > 100 (score=101)',
      `Result: ${JSON.stringify(gradeTooHigh)}`
    );

    const gradeExtreme = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', 999);
    assert(
      gradeExtreme.success === false && Boolean(gradeExtreme.error?.includes('nasa pagitan ng 60 at 100')),
      'saveGradeAction rejects score > 100 (score=999)',
      `Result: ${JSON.stringify(gradeExtreme)}`
    );

    // Test valid boundary and typical scores
    const gradeMinValid = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', 60);
    assert(
      gradeMinValid.success === true && gradeMinValid.data?.score === 60 && gradeMinValid.data?.passed === false,
      'saveGradeAction accepts boundary score=60 (passing mark: 75 -> passed: false)',
      `Result: ${JSON.stringify(gradeMinValid)}`
    );

    const gradePassing = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', 75);
    assert(
      gradePassing.success === true && gradePassing.data?.score === 75 && gradePassing.data?.passed === true,
      'saveGradeAction accepts boundary passing score=75 (passed: true)',
      `Result: ${JSON.stringify(gradePassing)}`
    );

    const gradeMaxValid = await saveGradeAction('stud-johnpaul-reyes', 'std-fil-4-q1-01', 'Q1', 100);
    assert(
      gradeMaxValid.success === true && gradeMaxValid.data?.score === 100 && gradeMaxValid.data?.descriptorCode === 'O',
      'saveGradeAction accepts boundary score=100 (descriptorCode: "O" - Outstanding)',
      `Result: ${JSON.stringify(gradeMaxValid)}`
    );

    // 2.2 Attendance status validation ('present', 'tardy', 'absent', 'excused')
    console.log('\n  [Sub-suite: recordAttendanceAction]');

    const validStatuses = ['present', 'tardy', 'absent', 'excused'] as const;
    for (const st of validStatuses) {
      const res = await recordAttendanceAction('stud-johnpaul-reyes', 'class-room-104', st, `Test ${st}`);
      assert(
        res.success === true && res.data?.status === st,
        `recordAttendanceAction accepts valid status '${st}'`,
        `Result: ${JSON.stringify(res)}`
      );
    }

    const invalidStatuses = ['cutting', 'late', 'unknown', 'sick', 'truant'] as any[];
    for (const badSt of invalidStatuses) {
      const badRes = await recordAttendanceAction('stud-johnpaul-reyes', 'class-room-104', badSt);
      assert(
        badRes.success === false && Boolean(badRes.error?.includes('Di-wastong katayuan sa attendance')),
        `recordAttendanceAction rejects invalid status '${badSt}'`,
        `Result: ${JSON.stringify(badRes)}`
      );
    }

    // 2.3 Core Values validation ('AO', 'SO', 'RO', 'NO')
    console.log('\n  [Sub-suite: saveCoreValuesAction]');

    const validCV = await saveCoreValuesAction('stud-johnpaul-reyes', 'Q1', {
      makaDiyos: 'AO',
      makatao: 'SO',
      makakalikasan: 'RO',
      makabansa: 'NO',
      remarks: 'Nagpapakita ng natatanging pagpapahalaga',
    });
    assert(
      validCV.success === true &&
        validCV.data?.makaDiyos === 'AO' &&
        validCV.data?.makatao === 'SO' &&
        validCV.data?.makakalikasan === 'RO' &&
        validCV.data?.makabansa === 'NO',
      'saveCoreValuesAction accepts valid DepEd markings (AO, SO, RO, NO)',
      `Result: ${JSON.stringify(validCV)}`
    );

    const invalidCV1 = await saveCoreValuesAction('stud-johnpaul-reyes', 'Q1', {
      makaDiyos: 'EX' as any, // Invalid marking
      makatao: 'SO',
      makakalikasan: 'RO',
      makabansa: 'NO',
    });
    assert(
      invalidCV1.success === false && Boolean(invalidCV1.error?.includes('AO, SO, RO, o NO lamang')),
      'saveCoreValuesAction rejects invalid marking "EX" for makaDiyos',
      `Result: ${JSON.stringify(invalidCV1)}`
    );

    const invalidCV2 = await saveCoreValuesAction('stud-johnpaul-reyes', 'Q1', {
      makaDiyos: 'AO',
      makatao: 'PASSED' as any,
      makakalikasan: 'RO',
      makabansa: 'NO',
    });
    assert(
      invalidCV2.success === false && Boolean(invalidCV2.error?.includes('AO, SO, RO, o NO lamang')),
      'saveCoreValuesAction rejects invalid marking "PASSED" for makatao',
      `Result: ${JSON.stringify(invalidCV2)}`
    );

    const invalidCV3 = await saveCoreValuesAction('stud-johnpaul-reyes', 'Q1', {
      makaDiyos: 'AO',
      makatao: 'SO',
      makakalikasan: '100' as any,
      makabansa: 'NO',
    });
    assert(
      invalidCV3.success === false && Boolean(invalidCV3.error?.includes('AO, SO, RO, o NO lamang')),
      'saveCoreValuesAction rejects numeric string "100" for makakalikasan',
      `Result: ${JSON.stringify(invalidCV3)}`
    );
  } finally {
    (process.env as any).NODE_ENV = originalNodeEnv;
  }
}

async function main() {
  console.log('STARTING PRODUCTION QUALITY GATE AUDIT & PENETRATION SUITE...');
  console.log('School: Daine Elementary School (DepEd Region IV-A CALABARZON, School ID: 107985)');
  
  await runPenetrationTests();
  await runPersistenceActionTests();

  console.log('\n===============================================================');
  console.log(`TEST SUMMARY: Total: ${totalTests} | Passed: ${passedTests} | Failed: ${failedTests}`);
  console.log('===============================================================');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    console.log('ALL PENETRATION & LOGIC TESTS PASSED WITH ZERO FAILURES.\n');
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
